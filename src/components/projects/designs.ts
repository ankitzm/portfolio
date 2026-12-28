import type { StaticImageData } from "next/image";

import clarity from "@/assets/engravings/clarity.webp";
import jerico from "@/assets/engravings/jerico.webp";
import nameIt from "@/assets/engravings/name-it.webp";
import nasa from "@/assets/engravings/nasa.webp";
import nftEmporium from "@/assets/engravings/nft-emporium.webp";
import openFunds from "@/assets/engravings/open-funds.webp";
import palladium from "@/assets/engravings/palladium.webp";
import safeDeploy from "@/assets/engravings/safe-deploy.webp";
import shareOnNetwork from "@/assets/engravings/share-on-network.webp";
import solLens from "@/assets/engravings/sol-lens.webp";
import solanaWedding from "@/assets/engravings/solana-wedding.webp";
import spinneret from "@/assets/engravings/spinneret.webp";
import termsSimplified from "@/assets/engravings/terms-simplified.webp";
import typeItAll from "@/assets/engravings/type-it-all.webp";

export type Design = {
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
