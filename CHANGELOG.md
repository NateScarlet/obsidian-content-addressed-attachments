# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [0.1.18](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.17...0.1.18) (2026-12-31)


### Features

* add remote image context menu actions ([75cc5c7](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/75cc5c7e6eaf45762f981fa0d9df1b6822b8e675)), refs [#64](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/64)
* expose public attachment resolver API and type declarations ([eef9222](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/eef922207a9359d6d4b328abe49a449027f7ae86)), refs [#65](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/65)
* publish typed helper package for public API lookup ([af23608](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/af23608a5a017d49af910eb59e4d00dc3dcc6d87)), refs [#66](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/66)
* ship single API package with runtime helper and types ([8a23d72](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/8a23d72a701ae039af80deae5af2a95f561fef1c))


### Bug Fixes

* should download locked links through the shared remote source seam ([41f0884](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/41f0884d50f56f8a4d05d7ccd85704a60df1a6e7)), refs [#59](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/59)

## [0.1.17](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.16...0.1.17) (2026-11-17)


### Features

* **cli:** add resolve subcommand for attachment content ([245ab57](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/245ab575adc156f2ce08608ca2f9cd4bdeb83e8f)), closes [#23](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/23)
* render secret placeholders in outbound header values ([5c3ca60](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/5c3ca60c92808a9a02131e334b853901bd001613)), closes [#25](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/25)

## [0.1.16](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.15...0.1.16) (2026-11-10)


### Features

* clean expired download copies by retention period and quota ([5d88f83](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/5d88f837319972a8b02a2f1e5da1dd5ef0ab41df)), closes [#47](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/47)
* **clean-unreferenced:** should batch reference lookups with pre-freshened cache ([22c5dd2](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/22c5dd2daae58a6ce4406fb86d2f6f41d3ee007f))
* **encryption:** support attachment encryption with AES-256-GCM ([#22](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/22)) ([009b809](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/009b809a14f61a261c5c46d71551e24e72930f09))
* **explorer:** show skeleton on tab switch and speed up unreferenced page ([a87e48e](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/a87e48e450c0134ab0fce92b9dd651531136e428)), closes [#40](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/40)
* **insert:** append a trailing newline after inserted attachment links ([c0a6841](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/c0a684106ce4f05fee800d5109d3c4bc068c48a0)), closes [#54](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/54)
* **preprocess:** add attachment preprocessing pipeline ([#28](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/28)) ([93e8e0b](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/93e8e0ba4816f63665e7393f131d0208fb22c355))
* render IPFS covers in Obsidian Base card views ([5fda0e4](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/5fda0e49c64b8f497e971afd1353889fb70a3a60))
* **resolver:** probe sources with cancellable fetch before download ([b746dec](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/b746dec8e350aa8c43fa83da12c3129e324250f2)), closes [#35](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/35)
* **resolver:** support per-baseUrl request headers ([0488e32](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/0488e3219a2cf86334d5497c8218a432d2a1e074))
* **utils:** support http:/// wrapped prefix for regular img src ([ced5631](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/ced56313bc05681830131145dd03a4ff4688ca9f)), closes [#34](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/34)


### Bug Fixes

* add loading/error placeholders for background images (Base card covers) ([1b7ef64](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/1b7ef64b3632506c066093c7be2a7ea1b098dec8)), closes [#46](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/46)
* disable spellcheck on remaining setting textareas ([7488877](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/748887774e10eab601ebdc512b6ab337f01da662)), closes [#31](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/31)
* **encryption:** decrypt downloaded non-local encrypted files immediately upon resolution ([e137d99](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/e137d999d9b829e4b1ec6b3b6280702b0ae86430))
* **encryption:** preserve deleted status on key import and auto-refresh settings UI ([8349cf4](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/8349cf4b98755d7ed638debcfbb3f2c66200c1a4))
* **explorer:** should keep stale size figures visible while revalidating ([7be586f](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/7be586fe77b0f84e231327e137d53e2635d018f4)), closes [#49](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/49)
* **gateways:** should not collect download dirs of disabled gateways ([d785875](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/d7858753409564d488c79b80827bc409c95f4ad4)), closes [#52](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/52)
* **links:** should not treat text after a locked link delimiter as the URL ([edbd1ef](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/edbd1efc4d8f0b91ab7209f5c0e96783116739b8)), closes [#50](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/50)
* **locking:** should resolve locked URL via gateways when source is unavailable ([f22c942](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/f22c94249bf8923dc1cf4985a33459e0b55eea9c))
* **quota:** exclude read-only gateway directories from download quota ([d9da5e9](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/d9da5e90cf4f8dce86f6319f7857ea4fe68ad085)), closes [#51](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/51)
* **reference:** should index note references from disk, not stale cache ([6e5e1c8](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/6e5e1c806a36bfbc45d83d0fb409c450afe9a92a)), closes [#41](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/41)
* **resolver:** should not notify per-source failure when another source succeeds ([ac6e2e5](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/ac6e2e57c22eeeb14bf763537419032d6c029677))
* **resolve:** should show resolution failures on failure placeholder images, not notices ([1b5c87f](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/1b5c87f282e5b410f6daba95e03e4e1e5c295841)), closes [#53](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/53)
* **restore:** should restore referenced files to dirs matching their link type ([ff91725](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/ff91725d46ab07c1d6684d27d876a0a122a664b1)), closes [#39](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/39)
* should cancel incremental scan on plugin unload ([dc0c424](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/dc0c424717dfe8c24529f7ae2ed10d703d1b7051))
* should close indexeddb connections on plugin unload ([96b5646](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/96b5646d3cd0ee89e128ee1f115209437cb07fe1))
* should coalesce concurrent metadata writes into a single transaction ([f06d625](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/f06d6258fd6c116439b30ff4f087beafec756628)), closes [#43](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/43)
* should keep incremental scan progress visible until scan ends ([06b0718](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/06b0718932ecb0cec7b8986563d8253cf9728b42))
* should not block url resolution on cas metadata sync ([9822670](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/9822670e92bf257c46b2a79935532b76363de9ce)), closes [#42](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/42)
* should not deadlock incremental scan on its own restore step ([ab175a1](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/ab175a136ffb3d06d17235dc482f9a8d2854484e)), closes [#45](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/45)
* should not lose recycle-bin state when the same cid exists in multiple dirs ([86e0db4](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/86e0db45c700ecc0bb7754dfafaee7be23aaf537))
* should not overwrite element changes while URL resolves asynchronously ([5dad4a9](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/5dad4a9d65defd19a62d727ebc130d2377c5fe14))
* should stream remote downloads to disk instead of buffering the whole object ([4557e09](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/4557e09e6c708c65d06b36169e7268e3ba8dd7fc)), closes [#55](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/55)
* **test:** polyfill DisposableStack in Vitest setup for CI environments ([55b2ce6](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/55b2ce6e36ce37827bcc3e549a95f3bbb52edddf))
* **ui:** clear svelte-check state_referenced_locally warnings in CASFileExplorer ([05feddf](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/05feddfce12a6d56d114966c930d478791b7e7fa))
* **ui:** dev guide links should point to the existing master branch ([25da769](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/25da7694eff253e020472878fd178d8ae3dc71f5))
* **ui:** make svelte-check and tsc pass on Svelte 5 component instances ([aa97b86](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/aa97b86d6d40c9cccd7373bdab7c2bff83f52e48))
* **ui:** should allow one note to reference the same cid multiple times ([ec4f84e](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/ec4f84ed3d462a9a445e84f2fd35de12c11ed30f))
* **ui:** use unique index keys for CASFileExplorer loading skeleton items ([56fbe2c](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/56fbe2cbd5327e914b144a7eac2db8523014664a))


### Performance Improvements

* **rebuild-index:** should batch metadata writes to avoid per-file IDB transactions ([1ab375a](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/1ab375a1e67edb8963e230a2e5d9decbe66e6b86))
* **rebuild-index:** should emit first object before scanning the whole vault ([0df38e6](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/0df38e6cdea49a51772ee6441198217e33668b5d))
* should bound concurrent tasks so large vaults do not freeze the UI ([4f87952](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/4f8795252954ced31f25a07351b41ae9a6e49183)), closes [#44](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/44)
* walk download directories directly instead of scanning metadata ([303e900](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/303e900b341f200727e021b22aa51581b7c26d2c)), closes [#48](https://github.com/NateScarlet/obsidian-content-addressed-attachments/issues/48)

## [0.1.15](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.14...0.1.15) (2026-06-26)


### Features

* move full-vault operations from command palette to settings panel ([bcf1797](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/bcf1797d4252f08e2b9f7c4b54ea780cf89fecdb))

## [0.1.14](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.13...0.1.14) (2026-05-30)


### Features

* 自动从回收站恢复仍在被引用的文件 ([30ad6b7](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/30ad6b7cf4e97674a0750ab2fd89f4580cd7a738))


### Bug Fixes

* wrong minAppVersion ([254d50f](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/254d50fc59ede8a02967915517ffcaa36c58490c))

## [0.1.13](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.12...0.1.13) (2026-04-19)


### Features

* add context menu commands to lock or unlock individual links ([079976b](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/079976b2c654e01d851d177bad04920bfb41bcae))
* add real-time progress notice and prevent concurrent execution for CAS file explorer actions ([073fea5](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/073fea5ef1b5a9beb95f7b4bd9ed34fb1ef3b9e6))

## [0.1.12](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.11...0.1.12) (2026-02-13)


### Features

* 插入附件后自动换行并移动光标 ([85383e7](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/85383e71a41a13ced745fab7022327b7a9f5c112))

## [0.1.11](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.10...0.1.11) (2025-12-31)


### Bug Fixes

* should not set default alt text on lock ([95430ab](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/95430abc8ca012f5d7e7e3989cdc344c83510162))

## [0.1.10](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.9...0.1.10) (2025-12-31)


### Features

* support external changes to cas dir ([24d391a](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/24d391aa7c437d09642547ef8f07bf80fc2650fd))
* supports add lock to http url ([1b96450](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/1b964503d5b9a202535d29ecdb5765863e7f8226))

## [0.1.9](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.8...0.1.9) (2025-12-02)


### Features

* add download message ([68ed71e](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/68ed71e1b3479f37c67e502f08d0632b0f23a22b))
* change link click behavior ([13b5b39](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/13b5b39555daf2662456c2b6631d34ae1f328716))
* move gateway delete button to modal ([7d9fd7a](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/7d9fd7a3a1c5e361a83ed836643a2e250cbc747c))
* only show trashed files in recycle bin ([89eaaca](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/89eaacacc5daab9d6c9e938cb85a09b848b16e66))
* set cursor position after file insert ([d69a6a1](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/d69a6a18da6526c4a0a2b9db54ffafde3fcf550e))
* support specify different download dir for each gateway ([eb3f916](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/eb3f91697859e79ecce167cfec1315416d001d65))
* use link title as fallback download name ([6cd444d](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/6cd444dcf11ffc7d0ed557f7d25b9975d7742ce9))


### Bug Fixes

* cas metadata object filter no work for trashed files ([008325c](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/008325cc3f13f78c9d01c8bf5a06cb7d831649e5))
* correct icon size ([ab4e24f](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/ab4e24f496a01e24ef1f5828cbc1c631015f30ee))
* should not recreate file image during revalidate ([12de79e](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/12de79e506dda77f9683625e594291034332a183))

## [0.1.8](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.7...0.1.8) (2025-11-27)


### Bug Fixes

* reference cache been removed immediately ([990ca11](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/990ca113e901e73779c7cd94d8de66005a817ed8))

## [0.1.7](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.6...0.1.7) (2025-11-27)


### Features

* add active note mode to file explorer ([b2a87f0](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/b2a87f0b2255ca8a4c248361a3ecebe03d8df2d6))
* add infinite scroll to file explorer ([1187d1d](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/1187d1d2a412cbcdc422f50b0178c5ad2d668b49))
* live update reference change ([773a3dd](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/773a3dd5512b24f890e715ee9a93cbce568bec1e))


### Bug Fixes

* incorrect filter result ([9c8095d](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/9c8095d245433c73f92e4baaea8e979ec42070cc))
* should publish cas metadata output object ([fa107b5](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/fa107b5b2d2216f126abbb92b375896ba935b983))
* should publish changes after commit ([4fb9d21](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/4fb9d21cf2cc972810538d90c20ceb8c9deaa7f9))

## [0.1.6](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.5...0.1.6) (2025-11-26)


### Features

* add icon to file explorer ([ea2460f](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/ea2460f60ca199d0f09b09fcb12fa169292e5488))
* add link copy button ([f086868](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/f0868680b8a6022246fb50bba36625d904f691b9))
* drag from file explorer as markdown link ([25a81bc](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/25a81bc9629c6545f4eaa9ffac26e7a8523092df))
* show cid in file explorer card ([2fc17ab](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/2fc17ab73e923e93e92bbe1be67ae1e718d8247f))

## [0.1.5](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.4...0.1.5) (2025-11-26)


### Features

* add incremental scan progress ([6c140f9](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/6c140f9921c0678b9767ccb49acaf72ef87fce75))
* add ribbon icon ([3bcc08b](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/3bcc08b2b9c8d28a0cb05e01595059678f83ae83))
* show file explorer in left leaf ([54b4342](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/54b4342b8d0e84ea6b924f1b44d7781310d1b3e9))
* show trashed image ([4112037](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/4112037563244e53fefe11b8dbe40dfac8d55610))
* update cas metadata on incremental scan ([a11d736](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/a11d73667842de4feea294a149aed57dc4b5fccc))
* update file explorer ([9f4b859](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/9f4b859ca899dc73ea6da775943bb779e6218372))
* update file explorer design ([ebd32cd](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/ebd32cd332706b507b86d702dbfe6b8e81b1cea4))

## [0.1.4](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.3...0.1.4) (2025-11-25)


### Features

* add file explorer ([e6afd6a](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/e6afd6a9b610645f3ae65d8579c481786d5ff41c))
* change file explorer to grid layout ([95bb502](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/95bb5022b41fe15896736d0fa6318ec76ee971ca))
* live update file explorer ([77945d3](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/77945d331dd2b3b694f3e9858587faf9f7ba1838))
* show estimate storage ([3e241b7](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/3e241b77d60d17332da4e39201ef55c06268e95a))


### Bug Fixes

* correct monospace font setting ([fead2e9](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/fead2e984b2e0c95b2de6ba78cf0e580c5b8e7bb))
* should record file size on load ([bc3443f](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/bc3443fef82864499bb292345b513a626dddab1f))
* wrong live update result after delete file ([8fce9fd](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/8fce9fd8a461de48295d8cce365f31dd5a73a5c8))

## [0.1.3](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.2...0.1.3) (2025-11-18)


### Features

* update setting tab style ([a8b7ae6](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/a8b7ae68d452406a9bca0992f0865820fa3efb23))

## [0.1.2](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.1...0.1.2) (2025-11-17)


### Features

* add image placeholder ([f6eaa37](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/f6eaa3739cbdbda887851fd3907399a4e44fd068))
* avoid duplicated fetch ([31bdaed](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/31bdaedb89048d80aae571ba49bd591c822bddec))
* live update migration progress ([30e6017](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/30e60175cb66563bbd000b019cb3815a760ec4e2))
* localize external files ([0730f59](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/0730f59718c8163ed2823af04e42123d824d6eb0))


### Bug Fixes

* wrong cas load result if restored ([356ceaf](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/356ceaf239dd9bbd496280dfb0d946a1eea864ec))
* wrong path used for external file ([d51000c](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/d51000c7cc30567331fc6f03d17e627d1c62cd74))

## [0.1.1](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.1.0...0.1.1) (2025-11-15)


### Features

* add url template preview ([957477b](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/957477b35d9e5cd5c2d7519f0439118d1991788b))
* use accent color when headers set ([61d307a](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/61d307ad559df8b2181fa8b75f03df80522e262e))

## [0.1.0](https://github.com/NateScarlet/obsidian-content-addressed-attachments/compare/0.0.4...0.1.0) (2025-11-14)


### ⚠ BREAKING CHANGES

* change cid base to base32upper

### Features

* change cid base to base32upper ([9e83b34](https://github.com/NateScarlet/obsidian-content-addressed-attachments/commit/9e83b3482bd4df94d959ab5e4dee0c54fa3e0e80))

## 0.0.2 (2025-11-14)


### Bug Fixes

* github private repo storage not work bc53a22
