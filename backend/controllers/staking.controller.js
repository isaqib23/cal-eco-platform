const UserModel = require('../models/user.model');
const {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse
} = require('../utils/response');

exports.create = async (req, res) => {
  try {
    req.body.user_id = req.user_id;
    req.body.address = req.address;
    const check = await UserModel.checkPeriodId(req.body);
    if (check.length === 0) {
      const { response, statusCode } = validationErrorResponse('Invalid plan');
      return res.status(statusCode).json(response);
    }
    req.body.token_amount = check[0].price;
    req.body.reward_token = check[0].token;
    const result = await UserModel.addStaking(req.body);
    const { response, statusCode } = successResponse({ id: result.insertId }, 'Staking created', 201);
    return res.status(statusCode).json(response);
  } catch (_e) {
    const { response, statusCode } = errorResponse('Internal error');
    return res.status(statusCode).json(response);
  }
};

exports.list = async (req, res) => {
  try {
    const data = await UserModel.getstakingHistory({ user_id: req.user_id });
    const { response, statusCode } = successResponse(data);
    return res.status(statusCode).json(response);
  } catch (_e) {
    const { response, statusCode } = errorResponse('Internal error');
    return res.status(statusCode).json(response);
  }
};

exports.claim = async (req, res) => {
  try {
    const body = { ...req.body, user_id: req.user_id };
    const rewardCheck = await UserModel.RewardClaimCheck(body);
    if (rewardCheck.length === 0 || rewardCheck[0].isClaimAvailable == 0) {
      const { response, statusCode } = validationErrorResponse('Claim not available yet');
      return res.status(statusCode).json(response);
    }
    const qty = await UserModel.stakingQuantity(body);
    if (qty.length === 0) {
      const { response, statusCode } = notFoundResponse('Invalid staking');
      return res.status(statusCode).json(response);
    }
    const token = parseFloat(qty[0].reward_token) * parseFloat(qty[0].remaining_quantity);
    if (token <= 0) {
      const { response, statusCode } = validationErrorResponse('No reward available');
      return res.status(statusCode).json(response);
    }
    await UserModel.SingalRewardClaim({ ...body, token });
    const { response, statusCode } = successResponse(null, 'Reward claimed');
    return res.status(statusCode).json(response);
  } catch (_e) {
    const { response, statusCode } = errorResponse('Internal error');
    return res.status(statusCode).json(response);
  }
};

exports.sell = async (req, res) => {
  try {
    const body = { ...req.body, user_id: req.user_id };
    const check = await UserModel.checkSellPlan(body);
    if (check.length === 0) {
      const { response, statusCode } = notFoundResponse('Invalid staking details');
      return res.status(statusCode).json(response);
    }
    await UserModel.SellPlan({ ...body, reward_token: parseFloat(check[0].reward_token) * parseFloat(check[0].remaining_quantity) });
    const { response, statusCode } = successResponse(null, 'Plan sold');
    return res.status(statusCode).json(response);
  } catch (_e) {
    const { response, statusCode } = errorResponse('Internal error');
    return res.status(statusCode).json(response);
  }
};


