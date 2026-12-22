# Third-party notices

`apps/services/storage` is a Go service. It compiles the following third-party
modules into the binary (pinned in `go.mod`):

| Module | Version | License | Used for |
| --- | --- | --- | --- |
| [github.com/disintegration/imaging](https://github.com/disintegration/imaging) | v1.6.2 | MIT | Decoding and Lanczos fit-inside resizing |
| [github.com/gen2brain/webp](https://github.com/gen2brain/webp) | v0.6.4 | MIT (bundles libwebp, BSD-3-Clause) | Pure-Go WebP encoding/decoding |
| [github.com/rwcarlsen/goexif](https://github.com/rwcarlsen/goexif) | v0.0.0-20190401172101-9e8deecbddbd | BSD-2-Clause | Reading EXIF metadata and orientation |
| [github.com/ebitengine/purego](https://github.com/ebitengine/purego) | v0.10.1 | Apache-2.0 | Optional loading of a system libwebp by `gen2brain/webp` (indirect) |
| [golang.org/x/image](https://golang.org/x/image) | v0.0.0-20191009234506-e7c1f5e7dbb8 | BSD-3-Clause | BMP/TIFF decoders used by `imaging` (indirect) |

`github.com/gen2brain/webp` embeds libwebp compiled to WebAssembly and
transpiled to Go; libwebp is Copyright (c) 2010, Google Inc. and distributed
under the BSD-3-Clause license. Full license texts ship with each module in the
Go module cache.

## MIT License (imaging, gen2brain/webp)

```text
MIT License

Copyright (c) 2012 Grigory Dryapak (imaging)
Copyright (c) 2024 gen2brain (webp)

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

## BSD 2-Clause License (goexif)

```text
Copyright (c) 2012, Robert Carlsen & Contributors
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

  * Redistributions of source code must retain the above copyright notice, this
    list of conditions and the following disclaimer.

  * Redistributions in binary form must reproduce the above copyright notice,
    this list of conditions and the following disclaimer in the documentation
    and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

## BSD 3-Clause License (libwebp bundled in gen2brain/webp, golang.org/x/image)

```text
Copyright (c) 2010, Google Inc. All rights reserved.
Copyright (c) 2009 The Go Authors. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

  * Redistributions of source code must retain the above copyright notice,
    this list of conditions and the following disclaimer.
  * Redistributions in binary form must reproduce the above copyright
    notice, this list of conditions and the following disclaimer in the
    documentation and/or other materials provided with the distribution.
  * Neither the name of Google Inc. nor the names of its contributors may be
    used to endorse or promote products derived from this software without
    specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

## Apache License 2.0 (ebitengine/purego)

`github.com/ebitengine/purego` is licensed under the Apache License, Version
2.0 (<https://www.apache.org/licenses/LICENSE-2.0>). It is only exercised when a
system `libwebp` shared library is present at runtime; otherwise
`gen2brain/webp` uses its embedded pure-Go codec.
