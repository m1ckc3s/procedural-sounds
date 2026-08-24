
# Third-party notices

This project builds on the excellent work of the open source projects below, all
released under the MIT License. Each project's copyright notice is listed here;
the full MIT License text is reproduced once at the end of this file and applies
to each of them. A copy of the first project's license also sits beside the
imported reference data at `data/reference/UPSTREAM-LICENSE`.

---

## raphaelsalaja/audio
https://github.com/raphaelsalaja/audio

Copyright (c) 2026 Raphael Salaja
License: MIT

## cuelume
https://github.com/Danilaa1/cuelume

Copyright (c) 2026 Daniel Belyi
License: MIT

## tiks
https://github.com/rexa-developer/tiks

Copyright (c) 2026 Rexa
License: MIT

## sensory-ui
https://github.com/SatyamVyas04/sensory-ui

Copyright (c) 2026 Satyam Vyas
License: MIT

## plinq
https://github.com/ndoherty-xyz/plinq

Copyright (c) ndoherty-xyz.
License: MIT

## soniq
https://github.com/JakubZitko/soniq

Copyright (c) 2026 JakubZitko
License: MIT

## RareUI
https://github.com/Codewithswappy/RareUI

Copyright (c) 2025 Swapnil Kalambe (RareUI)
License: MIT

## sound-lab
https://github.com/ManasBarman229/sound-lab

Copyright (c) 2025 Manas Barman
License: MIT

---

# Runtime dependencies of the terminal surface

The two packages below are not imported code or data: they are npm dependencies the
terminal surface resolves at run time, listed here under the same rule. Neither is
reachable from the product or the workbench, and neither is an audio library. The Web
Audio API is still the engine; `node-web-audio-api` is that same API supplied on a
platform that does not ship one.

## @opentui/core
https://github.com/anomalyco/opentui

Copyright (c) 2025 opentui
License: MIT

The terminal renderer behind `procedural-sounds tui`.

## node-web-audio-api
https://github.com/ircam-ismm/node-web-audio-api

Copyright (c) 2021-present IRCAM - Centre Pompidou (France, Paris)
License: BSD-3-Clause

A Web Audio API implementation for Node, supplying the globals `lib/audio/synth.ts`
addresses by name. Its license is reproduced in full at the end of this file, as it is
not the MIT License that covers everything above.

---
## MIT License

The following license applies to each project listed above, with the
corresponding copyright notice:

```
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```


---
## BSD 3-Clause License

The following license applies to `node-web-audio-api` only:

```
Copyright (c) 2021-present IRCAM - Centre Pompidou (France, Paris)

All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice, this
  list of conditions and the following disclaimer in the documentation and/or
  other materials provided with the distribution.

* Neither the name of the IRCAM nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```
