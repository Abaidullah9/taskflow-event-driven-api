import Comment from "../models/comment.js";
import Task from "../models/task.js";

const authorize = (doc: any, userId: string, docName: string) => {
  if (!doc) throw new Error(`${docName} not found`);
  if (doc.userId.toString() !== userId.toString()) throw new Error('not authorized');
  return doc;
};

export default {
  createComment: async (commentData: any, userId: string) => {
    const task = await Task.findById(commentData.taskId);
    authorize(task, userId, 'Task');
    return {
      comment: commentData.comment,
      taskId: commentData.taskId,
      userId: userId
    };
  },

  getCommentsByTask: async (taskId: string, userId: string) => {
    const task = await Task.findById(taskId);
    authorize(task, userId, 'Task');
    return await Comment.find({ taskId }).populate('userId', 'name email').populate('taskId', 'title');
  },

  updateComment: async (commentId: string, updatedComment: any, userId: string) => {
    const comment = await Comment.findById(commentId);
    authorize(comment, userId, 'Comment');
    comment!.comment = updatedComment.comment || updatedComment;
    return await comment!.save();
  },

  deleteComment: async (commentId: string, userId: string) => {
    const comment = await Comment.findById(commentId);
    authorize(comment, userId, 'Comment');
    await comment!.deleteOne();
    return { message: 'Comment deleted successfully', id: commentId };
  }
};