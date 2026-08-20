import TemplateConfetti from "./TemplateConfetti";
import TemplateScroll from "./TemplateScroll";
import TemplateQuiet from "./TemplateQuiet";

export default function RenderTemplate({ templateId, meta, images, labels }) {
  if (templateId === "confetti") return <TemplateConfetti meta={meta} images={images} labels={labels} />;
  if (templateId === "scroll") return <TemplateScroll meta={meta} images={images} labels={labels} />;
  return <TemplateQuiet meta={meta} images={images} labels={labels} />;
}
