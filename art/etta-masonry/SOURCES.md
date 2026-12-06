# Etta’s Service Rail material tiles

These are color-graded derivatives of three CC0 photographs downloaded as
1K JPEG diffuse maps from the Poly Haven asset API. The program only loads
the three local 64px or 128px WebP files it needs. The Low profile skips
all three image requests and retains the pre-existing procedural scene.

| Derived tile | Source and creator | Verified MD5 of the published 1K diffuse JPEG |
| --- | --- | --- |
| Brick | [Painted Worn Brick](https://polyhaven.com/a/painted_worn_brick), Dimitrios Savva | `496d32a03be8d2ca45201c3316a2fe79` |
| Plaster | [Damaged Plaster](https://polyhaven.com/a/damaged_plaster), Amal Kumar | `a8df39b93ebece3c1c84290e3e916ec1` |
| Slate | [Slate Floor](https://polyhaven.com/a/slate_floor), Dimitrios Savva | `33760bd0e0668f1ff92086a6cd9c38af` |

We checked the published lengths and digests once downloaded. To reproduce:
convert to luminance, autocontrast with a symmetric 1% cutoff, downsample
with Lanczos, and colorize from shadow to highlight. RGB endpoints are
brick (34,26,21)/(157,130,109), plaster (42,39,35)/(163,156,137), and slate
(29,29,34)/(126,124,112). Encode square WebP at quality 87. The WebGL
sampler remains nearest neighbor, and the original rail, props, and
collision geometry are not modified by texture selection.
