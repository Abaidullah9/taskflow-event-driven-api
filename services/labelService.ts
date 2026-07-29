import Label from '../models/label.js';

const authorize = (doc: any, userId: string, docName: string) => {
  if (!doc) throw new Error(`${docName} not found`);
  // Handle edge case where userId might be populated object
  const docUserId = doc.userId._id ? doc.userId._id.toString() : doc.userId.toString();
  if (docUserId !== userId.toString()) throw new Error('not authorized');
  return doc;
};

export default {
  createLabel: async (labelData: any, userId: string) => {
    return await new Label({ label: labelData.label, userId }).save();
  },

  getLabels: async (userId: string) => {
    return await Label.find({ userId }).populate('userId', 'name email');
  },

  getLabelById: async (labelId: string, userId: string) => {
    const label = await Label.findById(labelId).populate('userId', 'name email');
    return authorize(label, userId, 'label');
  },

  updateLabel: async (labelId: string, labelData: any, userId: string) => {
    const label = await Label.findById(labelId);
    authorize(label, userId, 'label');
    return await Label.findByIdAndUpdate(labelId, labelData, { new: true });
  },

  deleteLabel: async (labelId: string, userId: string) => {
    const label = await Label.findById(labelId);
    authorize(label, userId, 'label');
    await label!.deleteOne();
    return { id: labelId };
  }
};
