import * as analyticsService from '../services/analyticsService.js';

export const getOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getOverviewAnalytics();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getRegistrationTrends = async (req, res, next) => {
  try {
    const data = await analyticsService.getRegistrationTrends();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryDistribution = async (req, res, next) => {
  try {
    const data = await analyticsService.getCategoryDistribution();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};
