The following photographic materials and HDRI are from [Poly Haven](https://polyhaven.com/license) and are licensed CC0. Colour and OpenGL normal maps were resized and compressed. The cabinet and table finishes use colour-adjusted derivatives of the wood. The foliage atlas was generated from the project’s botanical spray generator.

* [grey_roof_tiles](https://polyhaven.com/a/grey_roof_tiles)
* [rustic_stone_wall](https://polyhaven.com/a/rustic_stone_wall)
* [stone_floor](https://polyhaven.com/a/stone_floor)
* [wood_floor](https://polyhaven.com/a/wood_floor)
* [grass_ground](https://polyhaven.com/a/grass_ground)
* [kloofendal_48d_partly_cloudy_puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)

The roof uses the concrete grain from `grey_roof_tiles` on a modelled pantile profile. The paired normal map describes its rolls and overlapping courses. The painted siding normal map follows the cover strips on the board texture.

From the repository root, `python3 flats/flat3/finishes/prepare.py` downloads the pinned source versions and derives a fresh set of finishes. It requires Pillow and NumPy. To recover the exact artist-graded files used in the delivered renders from the packed scene, run `blender -b flat3.blend --python-exit-code 1 --python flats/flat3/finishes/prepare.py`. The script checks each packed image against `sources.json` before writing any files.

The `walking` directory contains smaller copies of those finishes for the offline GLB. `python3 flats/flat3/finishes/prepare.py --walking` rebuilds them from the checked local files. The browser exporter verifies their hashes against the `walking` entries in `sources.json`.

The foreground planting uses linked mesh variants from [Shrub 03](https://polyhaven.com/a/shrub_03), [Fern 02](https://polyhaven.com/a/fern_02), and [Potted Plant 02](https://polyhaven.com/a/potted_plant_02). The distant woodland uses three side views and two overhead views of [Tree Small 02](https://polyhaven.com/a/tree_small_02). The front hedge combines the outer leaf sprays with a tile made from the individual Shrub 03 leaves. These four models and their textures are CC0. The reduced meshes, leaf textures and rendered tree atlases are included alongside this file. `sources.json` records the original asset URLs and checksums.

The four gallery prints (`gallery-0.jpg` to `gallery-3.jpg`) are thumbnails of the aerial, garden, courtyard and terrace renders made from this villa model.

The book bindings and embroidered cushion panels are illustrations drawn for this model. Their checksums and those of the gallery thumbnails are recorded under `authored` in `sources.json`.
