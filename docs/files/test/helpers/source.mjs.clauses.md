# File Clauses: test/helpers/source.mjs

- F1 @ `functionBody` : It stops before the next function.
  - run `functionBody("function a() {\r\n  1;\r\n}\r\nfunction b() {}", "function a(")` = `"function a() {\n  1;\n}"`
