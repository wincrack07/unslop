# Spanish

Rules for screens in Spanish, or screens that ship in Spanish and another language. Read this before the passes when the interface text is in Spanish. Where a rule here differs from the Copy and Type passes in the skill, this one wins.

Most Spanish slop is not decoration. It is English with the words swapped: every word capitalized, a question mark only at the end, a number format from another country and three ways of addressing the reader on one screen. Fix the language first, then run the passes as usual.

## Case and punctuation

- Sentence case, always. Spanish capitalizes the first word and proper names, nothing else. `Guardar Cambios` becomes `Guardar cambios`, `Configuración De Pagos` becomes `Configuración de pagos`.
- Days, months and languages are lowercase: `lunes`, `octubre`, `español`.
- Accents and `ñ` are never optional, including on capitals. `Configuracion`, `Dias`, `Menu` and `Ano` are bugs. `Año` and `ano` are different words.
- A question carries both marks, `¿Eliminar esta sucursal?`. A lone `?` at the end is a translation tell. The Copy pass removes exclamations, so `¡` rarely survives it.
- Quotes are `«»` or `""`, chosen once for the product.
- Write the word out. `Config.`, `Nro.` and `Cant.` become `Configuración`, `Número` and `Cantidad` when there is room, and there usually is.

## Register

- One way of addressing the reader for the whole product. `Ingresa tu correo` next to `Ingrese su contraseña` is slop.
- Keep the one the product already uses most. Count across the product, not one screen, and leave out strings the Copy pass removes anyway, like hype.
- When the count is close, or the product is new, choose by who reads it. `tú` suits most consumer and small business products. `usted` suits banking, health, government, and any brand that already speaks that way. `vosotros` only for a product made for Spain alone.
- Changing the register of a whole product is a decision for the user. Propose it in the direction.
- Buttons and menu items are infinitives: `Guardar`, `Cancelar`, `Agregar producto`. Instructions and empty states can speak to the reader: `Agrega tu primer producto`. Do not mix the two inside one menu.
- Write so the text does not assume a gender. `Bienvenido` becomes the page name, as any greeting does. `Registrado` becomes `Cuenta creada`. Never `tod@s` or `todxs`, a screen reader cannot say them.
- Use the words of the market the product sells in, and ask when you do not know it. `celular` or `móvil`, `computadora` or `ordenador`, `agregar` or `añadir`. For several countries at once, pick the word understood in all of them.

## Translated copy

- A word with a common Spanish form uses it. `Dashboard` becomes `Panel` or `Resumen`, `Settings` becomes `Configuración`, `Login` becomes `Iniciar sesión`, `Sign up` becomes `Crear cuenta`, `Submit` becomes `Guardar` or `Enviar`, `Upload` becomes `Subir`, `Password` becomes `Contraseña`.
- A word the trade really uses in that market stays, even if it is English. Do not turn `delivery` or `stock` into something nobody at the counter says.
- Calques get rewritten: `Remover` to `Quitar`, `Salvar` to `Guardar`, `Soporta` to `Admite`, `Librería` to `Biblioteca`, `Eventualmente` to `Con el tiempo`, `Aplicar para` to `Solicitar`.
- English passives and adverbs get shorter. `El archivo fue subido exitosamente` becomes `Archivo subido`. `Por favor, ingrese` becomes `Ingresa` or `Ingrese`.
- Spanish hype counts as hype: `potencia`, `revoluciona`, `impulsa`, `sin esfuerzo`, `mágico`, `inteligente`, `de última generación`, `lleva tu negocio al siguiente nivel`, `todo en uno`, `con IA` on everything. Say what the thing does.
- No greeting headline like `¡Bienvenido de nuevo, Julio! 👋`. The title names the page or the period.
- A change says what it compares to: `+12% frente al mes pasado`, `3 menos que el mes pasado`.
- Short labels: `Buscar`, not `Buscar cualquier cosa...`.
- Counts agree with their noun. `1 productos` and `producto(s)` are bugs. Use the plural forms of the project's translation system.

## Length

- Spanish runs 20 to 30% longer than English. A button, tab or column sized for the English word truncates the Spanish one.
- Let controls grow with their text, and check each one with its longest string. `Configuración` and `Administración` are the usual test for a sidebar.
- Never shrink the font to make a word fit, and never end a button label in an ellipsis. Find a shorter word, or give the control room.

## Numbers, money and dates

- The format follows the country, not the language. Mexico, Guatemala, Panama, Peru and the Dominican Republic write `1,234.56`. Spain, Argentina, Chile, Colombia and Uruguay write `1.234,56`. Costa Rica writes `1 234,56`.
- Format with the full locale, like `Intl.NumberFormat("es-MX")` or `"es-CO"`, and never by hand. A bare `"es"` gives Spain's format, which is wrong for a Latin American product. `"es-419"` is the generic Latin American one.
- Many countries share the `$` sign. When the product handles more than one currency or country, show which one, like `US$ 1,234.50` or `MXN 1,234.50`.
- Dates are written out as `27 de noviembre de 2026`, short as `27 nov 2026`. Never `November 27`. Numeric dates come from the locale, because some countries put the month first and most put the day first.
- One format per screen for percentages, `12%` or `12 %`, as the locale gives it.
- 12 or 24 hours comes from the locale too. Do not mix `3:45 p. m.` and `15:45` on one screen.

## Type

- The family has every Spanish glyph with its own drawing: `á é í ó ú ü ñ ¿ ¡ « » º ª`. A display face without them borrows single letters from a system font, and the borrowed letter shows in the middle of the word. Test a headline with `¿Qué pasó, señor? Año, pingüino`.
- Accented capitals, like `Á`, `É` and `Ñ`, need room above the line. A hero at a line height of 1.02 clips them, so use 1.08 to 1.15 when the headline has one.
- Set `lang="es"` on the root, or the right regional code. Hyphenation and screen readers depend on it.

## Language files

- When the text lives in language files, a copy change edits every language in the same change. Same keys in each file, same placeholders, like `{name}`, `%s` or `:count`.
- Each language is written natively. Do not fix the Spanish and paste a translation of it over the English, or the other way round.
- Run the project's parity or translation check after the Copy pass, if it has one.
- Text typed straight into a view, in a product that has language files, moves into them when the project's rules ask for it. Otherwise list it in the report.
- Brand names, product names and any value the code reads stay as they are.

---

Part of unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Keep this credit in copies and adaptations. This file was added in the fork by Julio Saldaña.
