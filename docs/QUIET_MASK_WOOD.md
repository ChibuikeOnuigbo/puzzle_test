# Quiet Mask bench veneer

The close tabletop uses a compact derivative of Rob Tuytel’s CC0
[Fine Grained Wood](https://polyhaven.com/a/fine_grained_wood). Downloaded
the [1K diffuse map](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/fine_grained_wood/fine_grained_wood_col_1k.jpg)
(SHA-256 d171f45ef01bc6e239b00dfaa4961bcd27f7d8e93e3962da3bd3d0ce703d802c).
Cropped clear wood, turned the grain with the board, then blurred,
downsampled the luminance to 41×17, and quantized it into a small string
grid. The bulky original image and associated other maps are not checked
in. The grid colors only the native tabletop, interpolated between
vertices with no sharpen filter or camera-space grain. Medium uses
fewer quads; Low keeps the untextured geometry. The fixed cutaway,
table hitbox, mask cradle, and reflectance clues are unchanged.
