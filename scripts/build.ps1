<#
.SYNOPSIS
  构建 NameRewrite 插件：Linux 插件二进制 + 面板产物 + release 压缩包。

.EXAMPLE
  pwsh ./scripts/build.ps1              # 交叉编译 linux/amd64 并打包
  pwsh ./scripts/build.ps1 -Local       # 只编本机平台，便于本地调试
  pwsh ./scripts/build.ps1 -SkipUI      # 只编后端，复用已有 dist/
#>
[CmdletBinding()]
param(
    [switch]$Local,
    [switch]$SkipUI
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
    $version = (Select-String -Path 'manifest.yaml' -Pattern '^version:\s*(.+)$').Matches[0].Groups[1].Value.Trim()
    Write-Host "==> NameRewrite $version" -ForegroundColor Cyan

    if (-not $SkipUI) {
        Write-Host '==> 构建面板 (ui)' -ForegroundColor Cyan
        Push-Location ui
        if (-not (Test-Path 'node_modules')) {
            if (Get-Command pnpm -ErrorAction SilentlyContinue) { pnpm install } else { npm install }
        }
        if (Get-Command pnpm -ErrorAction SilentlyContinue) { pnpm run build } else { npm run build }
        Pop-Location
        if (-not (Test-Path 'ui/dist/index.mjs')) { throw 'ui/dist/index.mjs 未生成' }
    }

    $env:CGO_ENABLED = '0'
    if ($Local) {
        Write-Host '==> 编译 (本机平台)' -ForegroundColor Cyan
        go build -trimpath -ldflags '-s -w' -o namerewrite .
    } else {
        Write-Host '==> 编译 (linux/amd64)' -ForegroundColor Cyan
        $env:GOOS = 'linux'; $env:GOARCH = 'amd64'
        go build -trimpath -ldflags '-s -w' -o namerewrite .
        Remove-Item Env:GOOS; Remove-Item Env:GOARCH
    }

    Write-Host '==> 测试' -ForegroundColor Cyan
    go vet ./...
    go test ./...

    if (-not $Local) {
        Write-Host '==> 打包 release' -ForegroundColor Cyan
        $stage = Join-Path $root "release\NameRewrite"
        Remove-Item -Recurse -Force "release" -ErrorAction SilentlyContinue
        New-Item -ItemType Directory -Force -Path $stage | Out-Null
        foreach ($item in @('manifest.yaml', 'namerewrite', 'icon.png', 'presets', 'ui')) {
            if (Test-Path $item) { Copy-Item -Recurse $item $stage }
        }
        Remove-Item -Recurse -Force (Join-Path $stage 'ui\node_modules') -ErrorAction SilentlyContinue
        Remove-Item -Recurse -Force (Join-Path $stage 'ui\src') -ErrorAction SilentlyContinue
        Remove-Item -Recurse -Force (Join-Path $stage 'ui\verify') -ErrorAction SilentlyContinue

        $zip = Join-Path $root "release\NameRewrite-$version.zip"
        Compress-Archive -Path $stage -DestinationPath $zip -Force
        $tgz = Join-Path $root "release\NameRewrite-$version.tar.gz"
        tar -czf $tgz -C (Join-Path $root 'release') NameRewrite
        Write-Host "==> 产物：" -ForegroundColor Green
        Get-Item $zip, $tgz | ForEach-Object { "    $($_.Name)  $($_.Length) B" }
    }
    Write-Host '==> 完成' -ForegroundColor Green
}
finally {
    Pop-Location
}