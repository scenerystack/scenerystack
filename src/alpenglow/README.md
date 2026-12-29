alpenglow
=======

Experimental rasterization engine, by PhET Interactive Simulations

### License

MIT license, see [LICENSE](LICENSE)

### Contributing

If you would like to contribute to this repo, please read
our [contributing guidelines](../../CONTRIBUTING.md).

### Viewing Plan and Documentation

Serve the SceneryStack `src/` directory, or a directory above it, with any static file server, and open
`alpenglow/index.html` in a browser.

### Running (experimental) Thimbleberry WGSL benchmarks

```sh
# Go to the alpenglow directory
cd ../alpenglow

# (on macOS) open Chrome with the appropriate flags
open -a "Google Chrome Canary" --args --enable-dawn-features=allow_unsafe_apis --enable-webgpu-developer-features --disable-dawn-features=timestamp_quantization

# browse to http://localhost:5173/alpenglow/tests/bench-thimbleberry.html
```
