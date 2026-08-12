const { z } = require("zod");

const formFieldSchema = z.object({
  name: z.string().min(1).max(50),
  type: z.enum(["text", "email", "textarea"]),
  required: z.boolean().default(false),
});

const createWidgetSchema = z.object({
  type: z.enum(["contact", "newsletter"]),
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  formFields: z.array(formFieldSchema).min(1).max(20),
  buttonText: z.string().min(1).max(50).default("Submit"),
  displayOptions: z
    .object({
      width: z.string().optional(),
      theme: z.string().optional(),
    })
    .optional(),
});

module.exports = {
  createWidgetSchema,
};