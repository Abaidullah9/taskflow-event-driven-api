import Comment from '../models/comment.js';
import client from '../config/redis.js';
import { producer } from '../config/kafka.js';
import type { ICreateCommentDto, IIdentifiableCommentDto } from '../utils/dtos/comment.dto.js';

const createComment = async (commentData: ICreateCommentDto, userId: string) => {
    const newComment = await Comment.create({
        comment: commentData.comment,
        taskId: commentData.taskId,
        userId: userId,
    });

    await client.del(`task:${commentData.taskId}:comments`);

    producer.send({
            topic: 'tasks-event',
            messages: [
                {
                    key: userId,
                    value: JSON.stringify({
                        type: 'comment-created',
                        commentId: newComment.id,
                        userId,
                        taskId: commentData.taskId,
                        timestamp: new Date().toISOString(),
                    }),
                },
            ],
        }).catch((err: unknown) => {
            console.error('Kafka comment creation event failed to send:', err);
        });

    return newComment;
};

const findAllComments = async (taskId: string) => {
    const cacheKey = `task:${taskId}:comments`;
    const cached = await client.get(cacheKey);
    if (cached) {
        return JSON.parse(cached);
    }
    const comments = await Comment.find({ taskId })
        .populate('userId', 'name email')
        .populate('taskId', 'title');
    await client.set(cacheKey, JSON.stringify(comments), { EX: 3600 });
    return comments;
};

const findCommentById = async (commentId: string) => {
    const cacheKey = `comment:${commentId}`;
    const cached = await client.get(cacheKey);
    if (cached) {
        return JSON.parse(cached);
    }
    const comment = await Comment.findById(commentId)
        .populate('userId', 'name email')
        .populate('taskId', 'title');
    if (!comment) return null;
    await client.set(cacheKey, JSON.stringify(comment), { EX: 3600 });
    return comment;
};

const updateComment = async (
    comment: IIdentifiableCommentDto,
    updatedComment: Partial<ICreateCommentDto>,
) => {
    const commentId = comment._id;
    const updated = await Comment.findByIdAndUpdate(
        commentId,
        { comment: updatedComment.comment },
        { new: true },
    );
    const tId = comment.taskId;
    if (tId) await client.del(`task:${tId}:comments`);
    await client.del(`comment:${commentId}`);
    const uId = comment.userId;
    producer
        .send({
            topic: 'tasks-event',
            messages: [
                {
                    key: uId as string,
                    value: JSON.stringify({
                        type: 'comment-updated',
                        commentId,
                        userId: uId,
                        taskId: tId,
                        timestamp: new Date().toISOString(),
                    }),
                },
            ],
        })
        .catch((err: unknown) => {
            console.error('Kafka comment update event failed to send:', err);
        });

    return updated;
};

const deleteComment = async (comment: IIdentifiableCommentDto) => {
    const commentId = comment._id;
    await Comment.deleteOne({ commentId });
    const tId = comment.taskId;
    if (tId) await client.del(`task:${tId}:comments`);
    await client.del(`comment:${commentId}`);
    const uId = comment.userId;
    producer
        .send({
            topic: 'tasks-event',
            messages: [
                {
                    key: uId as string,
                    value: JSON.stringify({
                        type: 'comment-deleted',
                        commentId,
                        userId: uId,
                        taskId: tId,
                        timestamp: new Date().toISOString(),
                    }),
                },
            ],
        })
        .catch((err: unknown) => {
            console.error('Kafka comment deletion event failed to send:', err);
        });

    return { id: commentId };
};

export default {
    createComment,
    findAllComments,
    findCommentById,
    updateComment,
    deleteComment,
};
