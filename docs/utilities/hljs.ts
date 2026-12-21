/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import hljs from "highlight.js/lib/core";

import plaintext from "highlight.js/lib/languages/plaintext";

import scss from "highlight.js/lib/languages/scss";
import shell from "highlight.js/lib/languages/shell";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";

// marked-highlight falls back to "plaintext" for languages that aren't
// registered; without this registration, highlighting such code blocks throws
// and breaks the whole Markdown render.
hljs.registerLanguage("plaintext", plaintext);

hljs.registerLanguage("scss", scss);
hljs.registerLanguage("console", shell);
hljs.registerLanguage("ts", typescript);
hljs.registerLanguage("html", xml);

export default hljs;
