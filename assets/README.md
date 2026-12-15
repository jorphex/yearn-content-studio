# Assets

Use one canonical copy of each public asset.

| Path | Role |
| --- | --- |
| `public/brand/` | Official presskit logo, symbol and token marks plus tokens |
| `public/fonts/` | Licensed Aeonik and Aeonik Mono copies |
| `references/presskit-2026-11-01/` | Captured presskit pages, tone guide and repo records |
| [yHelper captures](references/yhelper-2026-11-28/contact-sheet.jpg) | Public product screens for motion studies. [Sources and hashes](references/yhelper-2026-11-28/manifest.json) |

[Catalog](catalog.json) records file hashes, sources, roles and license information.
[Brand guide](../docs/BRAND.md) defines appearance and usage.

Keep private originals in `private/` when created.
Source packages include only public assets. Keep `private/` outside every public package.

Use the official presskit marks. Do not redraw or recolor them.
Respect clear space, minimum sizes and background rules in the brand guide.

```sh
make check
```

The check verifies catalog hashes and the directory map.
