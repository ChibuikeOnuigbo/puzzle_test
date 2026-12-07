# Sluice keeper materials

The High texture is a 152 × 76 grayscale tile derived from a small strip of the
weathered copper reference study generated for House 17. The crop was mirrored
on both axes and high-pass filtered to keep the original illustration's
lighting independent. It is clipped to the shell; Medium uses procedural grain
and Low uses plain shaded geometry. All limbs, cast shadows, and resin are
authored SVG, not a generated sprite. The creature only does a brief tail curl
and staggered grip correction in its guard pose, inspired by the supplied
Monster Forge's separate bob/jitter channels. The feet, puzzle state, contact
positions and hit regions are stable.

The optional splintered crate uses small high and medium wood-grain samples from
an original generated contact sheet dated December 6, 2026. It was made for
this scene, not taken from another game. The shadow, shape, splinters, screws,
dry pool and fresh drag marks are separate hand-drawn SVG paths in
`js/sluice-traces-art.js`. Low uses no crate texture.

- The Sluice scorpion uses an original generated macro study of dark damp bronze-brown cuticle: fine pores, uneven ridges, fine cracks and occasional dark maroon crust, with weak front light and no creature in the source. Cropped and desaturated for the scene, then exported as 280- and 112-pixel WebP. The shell, large pincer, small pincer and tail sockets each sample a different area of that same map. The stinger, blood drops, joints and plant points remain authored vector geometry. Low loads no map.
