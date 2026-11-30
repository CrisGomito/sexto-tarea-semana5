<?php
class Conexion {
    private $servidor = "localhost";
    private $usuario = "root";
    private $password = "";
    private $baseDatos = "sexto";

    public function conectar() {
        $conexion = new mysqli(
            $this->servidor,
            $this->usuario,
            $this->password,
            $this->baseDatos
        );

        if ($conexion->connect_error) {
            http_response_code(500);
            header("Content-Type: application/json; charset=UTF-8");
            echo json_encode([
                "estado" => false,
                "mensaje" => "Error de conexión a la base de datos"
            ]);
            exit();
        }

        $conexion->set_charset("utf8mb4");
        return $conexion;
    }
}
