import * as aiService from '../services/aiService.js';

export const generateDescription = async (req, res, next) => {
  try {
    const {
      title,
      category,
      targetAudience,
      eventDate,
      venue,
      keyActivities,
      tone,
    } = req.body;

    const description = await aiService.generateEventDescription({
      title,
      category,
      targetAudience,
      eventDate,
      venue,
      keyActivities,
      tone,
    });

    res.status(200).json({
      success: true,
      message: 'Event description successfully generated with Gemini AI.',
      description,
    });
  } catch (error) {
    next(error);
  }
};
