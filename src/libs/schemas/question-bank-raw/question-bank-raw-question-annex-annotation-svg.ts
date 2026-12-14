import { z } from "zod/mini";

const className = z.string().check(z.regex(/^[a-zA-Z_][\w-]*$/));
const paint = z.optional(
  z.string().check(z.regex(/^(?:none|#[\da-f]{3}|#[\da-f]{6}|#[\da-f]{8})$/i)),
);

export const questionBankRawQuestionAnnexAnnotationSvgSchema = z
  .strictObject({
    type: z.literal("svg"),
    class: z.union([className, z.array(className).check(z.minLength(1))]),
    color: paint,
    fill: paint,
    stroke: paint,
    strokeWidth: z.optional(z.number().check(z.gte(0))),
    opacity: z.optional(z.number().check(z.gte(0), z.lte(1))),
    rotation: z.optional(z.number()),
  })
  .check(
    z.refine((style) => {
      const { color, fill, stroke, strokeWidth, opacity, rotation } = style;
      const properties = [color, fill, stroke, strokeWidth, opacity, rotation];
      return properties.some((value) => value !== undefined);
    }, "An SVG annotation needs a style property."),
  );

export type QuestionBankRawQuestionAnnexAnnotationSvg = z.infer<
  typeof questionBankRawQuestionAnnexAnnotationSvgSchema
>;
