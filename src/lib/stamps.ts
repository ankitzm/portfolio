import type { StaticImageData } from "next/image";

import clarity from "../../public/projects/ink/clarity.webp";
import jerico from "../../public/projects/ink/jerico.webp";
import nameIt from "../../public/projects/ink/name-it.webp";
import nasa from "../../public/projects/ink/nasa.webp";
import nftEmporium from "../../public/projects/ink/nft-emporium.webp";
import openFunds from "../../public/projects/ink/open-funds.webp";
import palladium from "../../public/projects/ink/palladium.webp";
import safeDeploy from "../../public/projects/ink/safe-deploy.webp";
import shareOnNetwork from "../../public/projects/ink/share-on-network.webp";
import solLens from "../../public/projects/ink/sol-lens.webp";
import solanaWedding from "../../public/projects/ink/solana-wedding.webp";
import spinneret from "../../public/projects/ink/spinneret.webp";
import termsSimplified from "../../public/projects/ink/terms-simplified.webp";
import typeItAll from "../../public/projects/ink/type-it-all.webp";

type Design = {
  art: StaticImageData;
  /** Field and text colour. */
  tone: string;
  /** The art is dark line work; dark fields print it in white. */
  white?: boolean;
};

const leaf = { tone: "bg-leaf text-paper", white: true };
const cobalt = { tone: "bg-cobalt text-paper", white: true };
const sky = { tone: "bg-sky text-ink" };
const marigold = { tone: "bg-marigold text-ink" };
const blush = { tone: "bg-blush text-ink" };

/** Keyed by `image` in projects.json. */
const designs: Record<string, Design> = {
  spinneret: { art: spinneret, ...leaf },
  palladium: { art: palladium, ...sky },
  clarity: { art: clarity, ...marigold },
  jerico: { art: jerico, ...blush },
  "sol-lens": { art: solLens, ...cobalt },
  "terms-simplified": { art: termsSimplified, ...leaf },
  "share-on-network": { art: shareOnNetwork, ...marigold },
  "safe-deploy": {
    art: safeDeploy,
    tone: "bg-vermilion text-paper",
    white: true,
  },
  "open-funds": { art: openFunds, ...cobalt },
  "type-it-all": { art: typeItAll, ...sky },
  "name-it": { art: nameIt, ...marigold },
  "solana-wedding": { art: solanaWedding, ...blush },
  "nft-emporium": { art: nftEmporium, ...leaf },
  nasa: { art: nasa, ...cobalt },
};

export function stampDesign(image: string): Design {
  const design = designs[image];
  // Fails the build, not the visitor: every page is static.
  if (!design) throw new Error(`No stamp design for project "${image}"`);
  return design;
}
