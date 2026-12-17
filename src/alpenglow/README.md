alpenglow
=======

Experimental rasterization engine, by PhET Interactive Simulations

### License

MIT license, see [LICENSE](LICENSE)

### Contributing

If you would like to contribute to this repo, please read
our [contributing guidelines](https://github.com/phetsims/community/blob/main/CONTRIBUTING.md).

### Viewing Plan and Documentation

Go to http://localhost/alpenglow/doc/ (or an equivalent) to browse, where the document root is the directory with all of
the repositories checked out.

### Running (experimental) Thimbleberry WGSL benchmarks

```sh
# Go to the alpenglow directory
cd ../alpenglow

# (on macOS) open Chrome with the appropriate flags
open -a "Google Chrome Canary" --args --enable-dawn-features=allow_unsafe_apis --enable-webgpu-developer-features --disable-dawn-features=timestamp_quantization

# browse to http://localhost:5173/alpenglow/tests/bench-thimbleberry.html
```
