package com.example.incidenciasapp;

import android.content.Intent;
import android.database.Cursor;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ListView;
import android.widget.SimpleCursorAdapter;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

/*
 * CLASE CONTROLADOR: DashboardActivity
 * 
 * Panel principal de la app tras iniciar sesión. Muestra el listado de incidencias (READ)
 * y permite navegar al formulario de creación de nuevas incidencias (CREATE).
 */
public class DashboardActivity extends AppCompatActivity {

    private TextView tvWelcome;
    private Button btnNuevaIncidencia;
    private ListView lvIncidencias;
    private BaseDatosHelper dbHelper;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_dashboard);
        
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        // 1. Vinculamos las vistas del XML
        tvWelcome = findViewById(R.id.tvWelcome);
        btnNuevaIncidencia = findViewById(R.id.btnNuevaIncidencia);
        lvIncidencias = findViewById(R.id.lvIncidencias);

        // 2. Inicializamos nuestro Modelo (BaseDatosHelper)
        dbHelper = new BaseDatosHelper(this);

        // 3. Recogemos el rol que viajaba en el Intent desde MainActivity
        String rol = getIntent().getStringExtra("EXTRA_ROL");

        // 4. Cambiamos el texto de bienvenida según el rol detectado
        if ("ADMIN".equals(rol)) {
            tvWelcome.setText("Panel de Admin");
        } else {
            tvWelcome.setText("Panel de Empleado");
        }

        // 5. Botón "Nueva Incidencia" Abre la pantalla de creación (CRUD: CREATE)
        btnNuevaIncidencia.setOnClickListener(v -> {
            Intent intent = new Intent(DashboardActivity.this, CrearIncidenciaActivity.class);
            startActivity(intent);
        });

        // 6. Oyente de pulsación del ListView del "Panel De Incidencias"
        lvIncidencias.setOnItemClickListener((parent, view, position, id) -> {
            // Leemos los valores reales de la fila pulsada para no sobrescribirlos al cambiar el estado
            Cursor cursorFila = (Cursor) parent.getItemAtPosition(position);
            String tituloActual = cursorFila.getString(cursorFila.getColumnIndexOrThrow("titulo"));
            String areaActual = cursorFila.getString(cursorFila.getColumnIndexOrThrow("area"));
            String prioridadActual = cursorFila.getString(cursorFila.getColumnIndexOrThrow("prioridad"));
            // Comprobamos si el usuario activo tiene rol de "ADMIN"
            if ("ADMIN".equals(rol)) {
                // Creamos una ventana flotante de diálogo (AlertDialog) para el Admin
                new AlertDialog.Builder(DashboardActivity.this)
                        .setTitle("Opciones de Incidencia") // Título del diálogo flotante
                        .setMessage("¿Qué deseas hacer con esta incidencia?") // Mensaje explicativo del diálogo
                        .setPositiveButton("Eliminar", (dialog, which) -> {
                            /* Borramos la incidencia de la BD usando su id (CRUD: ELIMINATE) */
                            boolean borrado = dbHelper.eliminarIncidencia((int) id);

                            // Si se borró bien, mostramos Toast y recargamos la lista
                            if (borrado) {
                                Toast.makeText(DashboardActivity.this, "Incidencia eliminada con éxito", Toast.LENGTH_SHORT).show();
                                cargarIncidencias(); // Refresca el ListView en pantalla
                            }
                        })
                        // El siguiente casting es necesario para convertir id(long) a int y poder usar el meotodo "modificarEstadoIncidencia"
                        .setNeutralButton("Modificar", (dialog, which) -> modificarEstadoIncidencia((int) id, tituloActual, areaActual, prioridadActual))
                        .setNegativeButton("Cancelar", null) // Cierra el diálogo emergente sin hacer cambios
                        .show(); // Muestra físicamente el diálogo emergente en la pantalla del usuario
            } else {
                /* Si el usuario tiene rol de "EMPLEADO"....
                Creamos una ventana flotante de diálogo (AlertDialog) para el Empleado */
                new AlertDialog.Builder(DashboardActivity.this)
                        .setTitle("Opciones de Incidencia") // Título del diálogo flotante
                        .setMessage("¿Qué deseas hacer con esta incidencia?") // Mensaje explicativo del diálogo
                        .setPositiveButton("Modificar", (dialog, which) -> modificarEstadoIncidencia((int) id, tituloActual, areaActual, prioridadActual))
                        .setNegativeButton("Cancelar", null) // Cierra el diálogo emergente sin hacer cambios
                        .show(); // Muestra físicamente el diálogo emergente en la pantalla del usuario
            }
        });

    }

    @Override
    protected void onResume() {
        super.onResume();
        // onResume se ejecuta siempre que la pantalla vuelve a primer plano.
        // Recargamos la lista automáticamente al volver de crear una incidencia.
        cargarIncidencias();
    }

    //MÉTODOS AUXILIARES
    private void cargarIncidencias() { // CRUD: READ
        /* Llamamos al Helper para hacer el SELECT a la tabla "incidencias", es decir..
        ...Obtenemos el Cursor con todas las incidencias de SQLite */
        Cursor cursor = dbHelper.obtenerTodasIncidencias();

        /* Configuramos el adaptador para pintar los títulos + estado..
         * 'desdeColumnas' (Origen): Especifica de dónde salen los datos en la BD (columnas "titulo" y "estado").
         * 'hastaVistas' (Destino): Especifica a dónde enviamos los datos en la celda ("text1" para el texto
         * principal arriba y "text2" para el texto secundario abajo). */
        String[] desdeColumnas = {"titulo", "estado"};
        int[] hastaVistas = {android.R.id.text1, android.R.id.text2};

        /* Le pasamos el 'cursor' al constructor del SimpleCursorAdapter...
        Cuando le entregas el cursor al SimpleCursorAdapter en esa línea, el adaptador internamente busca
        la columna obligatoria _id de cada registro y la vincula con la posición de cada fila de la lista. */
        SimpleCursorAdapter adapter = new SimpleCursorAdapter(
                this,
                android.R.layout.simple_list_item_2, // Usamos la plantilla de 2 líneas para mostrar título (text1) y estado (text2)
                cursor,
                desdeColumnas,
                hastaVistas,
                0
        );
        // Asignamos el adaptador al ListView
        lvIncidencias.setAdapter(adapter);
    }

    // Spinner de elección de estado de Incidencia
    private void modificarEstadoIncidencia(int idIncidencia, String titulo, String area, String prioridad) {
        String[] estados = {"Pendiente", "En proceso", "Resuelta"};

        new AlertDialog.Builder(DashboardActivity.this)
                .setTitle("Cambiar Estado de Incidencia")
                //recibe el array "estados" (un obj dialog, y la posición del estado pulsado por el usuario)
                //.setItems incluye el setOnClickListener integrado por dentro.
                .setItems(estados, (dialog, posicion) -> {
                    String nuevoEstado = estados[posicion];

                    // Actualizamos el estado en SQLite (CRUD: UPDATE)
                    boolean actualizado = dbHelper.actualizarIncidencia(idIncidencia, titulo, area, prioridad, nuevoEstado);

                    if (actualizado) {
                        Toast.makeText(DashboardActivity.this, "Estado cambiado a: " + nuevoEstado, Toast.LENGTH_SHORT).show();
                        cargarIncidencias(); // Recargamos el ListView
                    }
                })
                .setNegativeButton("Cancelar", null)
                .show();
    }

}
