<?php
require_once "conexion.php";

class Producto {
    private $conexion;

    public $id;
    public $codigo;
    public $nombre;
    public $categoria;
    public $precio;
    public $stock;
    public $descripcion;

    public function __construct() {
        $db = new Conexion();
        $this->conexion = $db->conectar();
    }

    // LISTAR TODOS LOS PRODUCTOS
    public function listar() {
        $sql = "SELECT id, codigo, nombre, categoria, precio, stock, descripcion, fecha_registro
                FROM productos
                ORDER BY id DESC";
        $resultado = $this->conexion->query($sql);

        if (!$resultado) {
            return [];
        }

        $filas = $resultado->fetch_all(MYSQLI_ASSOC);
        return array_map([$this, "formatearFila"], $filas);
    }

    // BUSCAR UN PRODUCTO POR ID
    public function buscar() {
        $sql = "SELECT id, codigo, nombre, categoria, precio, stock, descripcion, fecha_registro
                FROM productos
                WHERE id = ?";
        $stmt = $this->conexion->prepare($sql);
        $stmt->bind_param("i", $this->id);
        $stmt->execute();
        $fila = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        return $fila ? $this->formatearFila($fila) : null;
    }

    // VERIFICAR SI EL CÓDIGO YA EXISTE
    public function codigoExiste($excluirId = 0) {
        if ($excluirId > 0) {
            $sql = "SELECT id FROM productos WHERE UPPER(codigo) = UPPER(?) AND id <> ? LIMIT 1";
            $stmt = $this->conexion->prepare($sql);
            $stmt->bind_param("si", $this->codigo, $excluirId);
        } else {
            $sql = "SELECT id FROM productos WHERE UPPER(codigo) = UPPER(?) LIMIT 1";
            $stmt = $this->conexion->prepare($sql);
            $stmt->bind_param("s", $this->codigo);
        }

        $stmt->execute();
        $existe = $stmt->get_result()->num_rows > 0;
        $stmt->close();

        return $existe;
    }

    // INSERTAR PRODUCTO
    public function insertar() {
        $sql = "INSERT INTO productos (codigo, nombre, categoria, precio, stock, descripcion)
                VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $this->conexion->prepare($sql);
        $stmt->bind_param(
            "sssdis",
            $this->codigo,
            $this->nombre,
            $this->categoria,
            $this->precio,
            $this->stock,
            $this->descripcion
        );

        $ejecutado = $stmt->execute();
        if ($ejecutado) {
            $this->id = $this->conexion->insert_id;
        }
        $stmt->close();

        return $ejecutado;
    }

    // ACTUALIZAR PRODUCTO
    public function actualizar() {
        $sql = "UPDATE productos
                SET codigo = ?,
                    nombre = ?,
                    categoria = ?,
                    precio = ?,
                    stock = ?,
                    descripcion = ?
                WHERE id = ?";
        $stmt = $this->conexion->prepare($sql);
        $stmt->bind_param(
            "sssdisi",
            $this->codigo,
            $this->nombre,
            $this->categoria,
            $this->precio,
            $this->stock,
            $this->descripcion,
            $this->id
        );

        $ejecutado = $stmt->execute();
        $stmt->close();

        return $ejecutado;
    }

    // ELIMINAR PRODUCTO
    public function eliminar() {
        $sql = "DELETE FROM productos WHERE id = ?";
        $stmt = $this->conexion->prepare($sql);
        $stmt->bind_param("i", $this->id);
        $ejecutado = $stmt->execute();
        $afectadas = $stmt->affected_rows;
        $stmt->close();

        return $ejecutado && $afectadas > 0;
    }

    private function formatearFila($fila) {
        return [
            "id" => (int)$fila["id"],
            "codigo" => $fila["codigo"],
            "nombre" => $fila["nombre"],
            "categoria" => $fila["categoria"],
            "precio" => (float)$fila["precio"],
            "stock" => (int)$fila["stock"],
            "descripcion" => $fila["descripcion"] ?? "",
            "fecha_registro" => $fila["fecha_registro"] ?? null
        ];
    }
}
