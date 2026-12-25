La `Caja` conoce cada descuento por su nombre. Reescríbela para que acepte **cualquiera**, también los que aún no existen.

- `Descuento` ya está escrita: recibe un total y devuelve otro. No la cambies.
- Completa la clase `Porcentaje`, que es un `Descuento`. `new Porcentaje(20)` rebaja un 20 %, **redondeado a 2 decimales**. Un porcentaje menor que 0 o mayor que 100 lanza `IllegalArgumentException`.
- `Caja` recibe en su constructor una `List<Descuento>`. Si alguien cambia esa lista después, la caja no se entera.
- `cobrar(total)` aplica todos los descuentos **en el orden de la lista**, cada uno sobre lo que dejó el anterior.
- La caja nunca cobra menos de 0, aunque los descuentos se pasen.

El taller probará tu caja con descuentos que no has visto.
