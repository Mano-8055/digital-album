import { type PageTypographyProps } from "./pageTypography";
import { LandingPageFrame, type LandingPageProps } from "./LandingPageFrame";
export { LandingPageFrame } from "./LandingPageFrame";
export type { LandingPageFrameProps, LandingPageProps } from "./LandingPageFrame";

/**
 * The Forever Book — Interactive 3D Wedding Album
 * The only landing page in this family that does NOT take typography props —
 * it is entirely self-contained with its own @font-face rules and no override
 * surface. The component signature is intentionally simpler.
 *
 * However, to match the configured usage from ThreeUI, we accept the typography
 * props even though they don't affect the self-contained page.
 */
type MengToSketchbookProps = LandingPageProps & PageTypographyProps;

export function MengToSketchbookLandingPage(props: MengToSketchbookProps) {
  const { headingFont, bodyFont, headingWeight, bodyWeight, primaryColor, headingSize, bodySize, headingLetterSpacing, ...frameProps } = props;
  return <LandingPageFrame {...frameProps} title="The Forever Book — Interactive 3D Wedding Album | Alpha Developer" sourceUrl="/landing-pages/meng-to-sketchbook.html" />;
}