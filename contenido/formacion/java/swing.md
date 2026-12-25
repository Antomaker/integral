Swing dibuja ventanas de escritorio. Las piezas se meten unas dentro de otras: ventana, panel, componentes.

```java
SwingUtilities.invokeLater(() -> {
    JFrame ventana = new JFrame("Saludo");
    JTextField nombre = new JTextField(15);
    JButton boton = new JButton("Saludar");
    JLabel salida = new JLabel(" ");

    boton.addActionListener(e -> salida.setText("Hola, " + nombre.getText()));

    JPanel panel = new JPanel();          // FlowLayout por defecto
    panel.add(nombre);
    panel.add(boton);
    panel.add(salida);
    ventana.add(panel);

    ventana.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
    ventana.pack();
    ventana.setLocationRelativeTo(null);  // centrada
    ventana.setVisible(true);
});
```

## Quién coloca

- `FlowLayout`: en fila, y baja cuando no cabe.
- `BorderLayout`: cinco zonas, `NORTH`, `SOUTH`, `EAST`, `WEST` y `CENTER`.
- `GridLayout(3, 2)`: rejilla de 3 filas y 2 columnas.

## Las piezas

`JTable` para tablas, `JTabbedPane` para pestañas, `JComboBox` con `getSelectedItem()`. Los `JRadioButton` solo se excluyen entre sí dentro de un `ButtonGroup`. Tablas, listas y textos largos van dentro de un `JScrollPane`, o no habrá barras.

## El hilo que no debes bloquear

Un solo hilo, el **EDT**, pinta y atiende clics. Por eso se arranca con `invokeLater`. Si en un botón haces algo largo, la ventana se congela. Para eso está `SwingWorker`: el trabajo va en `doInBackground()`, fuera del EDT, y la pantalla se actualiza en `process()` o `done()`.

**Qué cedes:** Swing viene con Java y funciona sin instalar nada, pero hoy casi todo lo nuevo es web. Aprende aquí los eventos y el hilo de la interfaz: los volverás a ver en cualquier plataforma. La tienda no lo pide.
