import Joi from "joi";

const realDate = (value, helpers) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return helpers.message("YYYY-MM-DD 형식으로 입력하세요.");
  }
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return helpers.message("존재하지 않는 날짜입니다.");
  }
  return value;
};

export const dateQuerySchema = Joi.object({
  date: Joi.string().required().custom(realDate).messages({
    "any.required": "날짜를 입력하세요.",
    "string.empty": "날짜를 입력하세요.",
  }),
});

export const createTodoSchema = Joi.object({
  date: Joi.string().required().custom(realDate).messages({
    "any.required": "날짜를 입력하세요.",
    "string.empty": "날짜를 입력하세요.",
  }),
  title: Joi.string().trim().min(1).max(100).required().messages({
    "any.required": "할 일을 입력하세요.",
    "string.empty": "할 일을 입력하세요.",
    "string.max": "100자 이하로 입력하세요.",
  }),
  user_id: Joi.number().integer().positive().optional(),
});

export const updateTodoSchema = Joi.object({
  title: Joi.string().trim().min(1).max(100).messages({
    "string.empty": "할 일을 입력하세요.",
    "string.max": "100자 이하로 입력하세요.",
  }),
  done: Joi.boolean(),
}).min(1);

export const monthQuerySchema = Joi.object({
  month: Joi.string()
    .pattern(/^\d{4}-(0[1-9]|1[0-2])$/)
    .required()
    .messages({
      "any.required": "월을 입력하세요.",
      "string.pattern.base": "YYYY-MM 형식으로 입력하세요.",
    }),
});
