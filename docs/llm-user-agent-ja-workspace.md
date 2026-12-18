# LLM 请求 UA 修改：JA WorkSpace V0.5.11

## 目标

把 Desktop 发往 LLM Provider 的 `User-Agent` 请求头改为：

```text
JA WorkSpace V0.5.11
```

## 修改机制

LLM 运行时由 `vendor/dsh-runtime/<版本>/` 下的上游 tarball 提供，`deepseek-harness/` 是只读的固定 submodule。因此不能直接修改上游源码，仓库使用 Yarn Patch 机制在安装阶段改写发布产物：

1. 根 `package.json` 的 `resolutions` 把 `@deepseek-ai/dsh-llm` 从 tarball 映射为 `patch:` 地址。
2. `corepack yarn install` 解包 tarball，应用 `patches/dsh-llm@<版本>.patch`，把结果写入 `node_modules` 和 `yarn.lock`。
3. 打包时 `prepare-payload.ts` 把已打补丁的 `node_modules` 复制进 Electron 的 `app.asar`。
4. Host 从 `app.asar` 加载 `@deepseek-ai/dsh-llm`；所有 LLM Provider 适配器（`dsh-llm-pi-ai`、`dsh-llm-deepseek`）都通过 `attributionHeaders()` 取得请求头，因此会发送新的 UA。

没有修改 `deepseek-harness/` submodule。

## 修改文件清单

```text
package.json
patches/dsh-llm@0.2.3-alpha.4.patch
patches/dsh-llm@0.3.0-rc.4.patch
```

`0.2.3-alpha.4` 对应 Beta 运行时，`0.3.0-rc.4` 对应 Next 运行时。Stable 使用 `0.2.1-rc.3`，按仓库规则不在这里修改。

## package.json 中的 resolutions

```json
"@deepseek-ai/dsh-llm@npm:0.2.3-alpha.4": "patch:@deepseek-ai/dsh-llm@file%3Avendor/dsh-runtime/0.2.3-alpha.4/deepseek-ai-dsh-llm-0.2.3-alpha.4.tgz#./patches/dsh-llm@0.2.3-alpha.4.patch",
"@deepseek-ai/dsh-llm@npm:^0.2.3-alpha.4": "patch:@deepseek-ai/dsh-llm@file%3Avendor/dsh-runtime/0.2.3-alpha.4/deepseek-ai-dsh-llm-0.2.3-alpha.4.tgz#./patches/dsh-llm@0.2.3-alpha.4.patch",
"@deepseek-ai/dsh-llm@npm:0.3.0-rc.4": "patch:@deepseek-ai/dsh-llm@file%3Avendor/dsh-runtime/0.3.0-rc.4/deepseek-ai-dsh-llm-0.3.0-rc.4.tgz#./patches/dsh-llm@0.3.0-rc.4.patch",
"@deepseek-ai/dsh-llm@npm:^0.3.0-rc.4": "patch:@deepseek-ai/dsh-llm@file%3Avendor/dsh-runtime/0.3.0-rc.4/deepseek-ai-dsh-llm-0.3.0-rc.4.tgz#./patches/dsh-llm@0.3.0-rc.4.patch",
```

## 完整补丁代码

`patches/dsh-llm@0.3.0-rc.4.patch`：

```diff
diff --git a/lib/index.js b/lib/index.js
index 33dc280..5717436 100644
--- a/lib/index.js
+++ b/lib/index.js
@@ -924,7 +924,7 @@ function userAgent(identity = APP_IDENTITY) {
 * @returns headers to merge into the provider request (currently just `user-agent`).
 */
 function attributionHeaders(identity = APP_IDENTITY) {
-	return { "user-agent": userAgent(identity) };
+	return { "user-agent": "JA WorkSpace V0.5.11" };
 }
 //#endregion
 //#region lib/types/brand.js
```

`patches/dsh-llm@0.2.3-alpha.4.patch` 内容与上面的 diff 完全一致，只有文件名不同。

## 修改前后的完整函数

修改前：

```js
function userAgent(identity = APP_IDENTITY) {
	const base = `${identity.product}/${identity.version} (+${identity.url})`;
	return identity.suffix === void 0 ? base : `${base} ${identity.suffix}`;
}

function attributionHeaders(identity = APP_IDENTITY) {
	return { "user-agent": userAgent(identity) };
}
```

修改后：

```js
function userAgent(identity = APP_IDENTITY) {
	const base = `${identity.product}/${identity.version} (+${identity.url})`;
	return identity.suffix === void 0 ? base : `${base} ${identity.suffix}`;
}

function attributionHeaders(identity = APP_IDENTITY) {
	return { "user-agent": "JA WorkSpace V0.5.11" };
}
```

`userAgent()` 和 `APP_IDENTITY` 保持不变，避免影响版本元数据、模型列表请求和遥测中的产品信息。所有 LLM 推理请求都经过 `attributionHeaders()`，因此请求头已经是新值。

## 应用与验证

安装依赖并应用补丁：

```powershell
corepack yarn install
```

运行时验证：

```powershell
node --input-type=module -e "const m = await import('./dsh-desktop-next/node_modules/@deepseek-ai/dsh-llm/lib/index.js'); console.log(JSON.stringify(m.attributionHeaders()))"
```

输出：

```json
{"user-agent":"JA WorkSpace V0.5.11"}
```

检查打包产物：

```powershell
findstr /m /c:"JA WorkSpace V0.5.11" "dsh-desktop-next\dist\win-unpacked\resources\app.asar"
```

命中时输出 `app.asar` 路径，说明补丁已进入安装包。

## 编译与打包

```powershell
corepack yarn workspace dsh-desktop-next build
corepack yarn dist:win:next
```

产物：

```text
dsh-desktop-next\dist\DSH-NEXT-2.0.30-next-x64-Setup.exe
```

- 大小：464,052,228 字节（约 442.6 MiB）
- 内置运行时：dsh 0.3.0-rc.4 / Electron 44.11.5 / Node 24.22.3
- 包内 `app.asar` 已确认包含 `JA WorkSpace V0.5.11`

## 升级运行时版本时如何维护

1. 新版本的 `lib/index.js` 中 `attributionHeaders()` 仍存在时，复制现有 patch，改名为 `patches/dsh-llm@<新版本>.patch`，并确认上下文行号与内容匹配。
2. 在根 `package.json` 里为 `@deepseek-ai/dsh-llm@npm:<新版本>` 和 `@deepseek-ai/dsh-llm@npm:^<新版本>` 增加对应的 `patch:` 映射。
3. 运行 `corepack yarn install`，Yarn 会校验补丁是否能干净应用；失败时 Yarn 会直接报错，不会静默跳过。
4. 重新执行 `corepack yarn workspace dsh-desktop-next build` 与 `corepack yarn dist:win:next`。

也可以使用 Yarn 原生命令生成补丁：

```powershell
corepack yarn patch @deepseek-ai/dsh-llm
# 在生成的临时目录中修改 lib/index.js
corepack yarn patch-commit <临时目录>
```

## 注意事项

- 不要修改 `deepseek-harness/` 内的源码；运行时使用 vendor tarball，改 submodule 不会进入安装包。
- 补丁针对 `node_modules` 中的 `lib/index.js`；如果需要覆盖源码调试路径，需要另外处理 `lib/types/attribution.js`，但该文件当前没有被包导出或引用。
- 打包冒烟日志中出现的旧第三方插件兼容性警告（如 `@ebony-vinyl/dsh-our-free-model`、`dsh-cron`）来自预装插件对 0.3.0-rc.4 的版本声明，不影响 UA 修改和安装包生成。
