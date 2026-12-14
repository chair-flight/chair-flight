import sharp from "sharp";
import { generateAnnotatedSvg } from "./generate-annotated-svg.ts";
import type { QuestionBankRawQuestionAnnex } from "../../schemas/question-bank-raw/question-bank-raw-question-annex.ts";

export const generateAnnotatedWebp = async ({
  file,
  width,
  height,
  annotations,
  viewport,
}: {
  file: Buffer;
  width: number;
  height: number;
  annotations: QuestionBankRawQuestionAnnex["annotations"];
  viewport?: QuestionBankRawQuestionAnnex["viewport"];
}): Promise<Buffer> => {
  if (!viewport && !annotations.length) return file;

  const image = sharp(file).keepIccProfile();
  const metadata = await image.metadata();
  const [x, y, w, h] = viewport ?? [0, 0, metadata.width, metadata.height];
  const left = Math.max(0, Math.floor(x));
  const top = Math.max(0, Math.floor(y));
  const right = Math.min(metadata.width, Math.ceil(x + w));
  const bottom = Math.min(metadata.height, Math.ceil(y + h));
  const area = { left, top, width: right - left, height: bottom - top };
  if (viewport) image.extract(area);

  if (annotations.length) {
    const overlay = generateAnnotatedSvg({
      width: area.width,
      height: area.height,
      annotations,
      viewport: viewport
        ? [left, top, area.width, area.height]
        : [0, 0, width, height],
    });
    image.composite([{ input: overlay }]);
  }
  return image.webp({ lossless: true }).toBuffer();
};
