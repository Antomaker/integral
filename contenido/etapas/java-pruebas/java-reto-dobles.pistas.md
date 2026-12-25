**Hay dos caminos**: el banco acepta o rechaza. En cada uno, pregunta dos cosas: qué devuelve y qué ha hecho.
---
**Para decidir el camino**, `when(banco.cobrar(any(), any())).thenReturn(…)`. Va antes de llamar a `confirmar`.

**Para ver qué ha hecho**, `verify(…)`, que va después.
---
**Si se te escapa «cobra un euro de más» o «avisa a otra persona»**, estás comprobando con `any()`. Ahí va el valor exacto.

Si mezclas un valor exacto con `anyString()`, el exacto va dentro de `eq(…)`.
---
**Casi el código.**

- `verify(banco, times(1)).cobrar("ana", new BigDecimal("30"));`
- `verify(correo).enviar(eq("ana"), anyString());`
- `when(banco.cobrar(any(), any())).thenReturn(false);`
- `verify(correo, never()).enviar(any(), any());`
