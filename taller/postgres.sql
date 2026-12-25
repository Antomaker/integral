-- El código de los retos se ejecuta con este rol: no es superusuario y solo puede crear esquemas en «retos».
create role alumno login password 'alumno' connection limit 5;
alter role alumno set statement_timeout = '3s';
grant create on database retos to alumno;
-- Cuentas de programas que aparecen en el reto de permisos. No pueden entrar: solo reciben lo que el alumno les da.
create role tienda_web nologin;
create role informes nologin;
