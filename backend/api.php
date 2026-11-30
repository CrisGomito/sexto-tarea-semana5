<?php
$origenesPermitidos = [
    "http://localhost:4200",
    "http://127.0.0.1:4200",
    "http://localhost:3000",
    "http://127.0.0.1:3000"
];

$origen = $_SERVER["HTTP_ORIGIN"] ?? "";
if (in_array($origen, $origenesPermitidos, true)) {
    header("Access-Control-Allow-Origin: " . $origen);
    header("Vary: Origin");
} else {
    header("Access-Control-Allow-Origin: http://localhost:4200");
}

header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "producto.php";

function obtenerIdSolicitud(): int {
    if (isset($_GET["id"])) {
        return max(0, intval($_GET["id"]));
    }

    if (!empty($_SERVER["PATH_INFO"])) {
        $segmentos = explode("/", trim($_SERVER["PATH_INFO"], "/"));
        $ultimo = end($segmentos);
        if (is_numeric($ultimo)) {
            return max(0, intval($ultimo));
        }
    }

    return 0;
}

function validarDatosProducto(?array $datos): array {
    $errores = [];

    if (!is_array($datos)) {
        return ["El cuerpo JSON de la solicitud no es válido."];
    }

    $codigo = trim((string)($datos["codigo"] ?? ""));
    $nombre = trim((string)($datos["nombre"] ?? ""));
    $categoria = trim((string)($datos["categoria"] ?? ""));
    $precio = $datos["precio"] ?? null;
    $stock = $datos["stock"] ?? null;
    $descripcion = trim((string)($datos["descripcion"] ?? ""));

    if ($codigo === "" || strlen($codigo) < 3 || strlen($codigo) > 30) {
        $errores[] = "El código es obligatorio y debe tener entre 3 y 30 caracteres.";
    }

    if ($nombre === "" || strlen($nombre) < 2 || strlen($nombre) > 120) {
        $errores[] = "El nombre es obligatorio y debe tener entre 2 y 120 caracteres.";
    }

    if ($categoria === "" || strlen($categoria) > 60) {
        $errores[] = "La categoría es obligatoria.";
    }

    if (!is_numeric($precio) || floatval($precio) <= 0) {
        $errores[] = "El precio debe ser un número mayor a 0.";
    }

    if (!is_numeric($stock) || intval($stock) < 0 || floor(floatval($stock)) != floatval($stock)) {
        $errores[] = "El stock debe ser un número entero mayor o igual a 0.";
    }

    if (strlen($descripcion) > 300) {
        $errores[] = "La descripción no puede superar los 300 caracteres.";
    }

    return $errores;
}

$producto = new Producto();
$metodo = $_SERVER["REQUEST_METHOD"];
$cuerpo = file_get_contents("php://input");
$datos = $cuerpo ? json_decode($cuerpo, true) : null;
$producto->id = obtenerIdSolicitud();

switch ($metodo) {
    case "GET":
        if ($producto->id > 0) {
            $encontrado = $producto->buscar();
            if (!$encontrado) {
                http_response_code(404);
                echo json_encode([
                    "estado" => false,
                    "mensaje" => "Producto no encontrado"
                ]);
            } else {
                echo json_encode($encontrado);
            }
        } else {
            echo json_encode($producto->listar());
        }
        break;

    case "POST":
        $errores = validarDatosProducto($datos);
        if (!empty($errores)) {
            http_response_code(400);
            echo json_encode([
                "estado" => false,
                "mensaje" => implode(" ", $errores)
            ]);
            break;
        }

        $producto->codigo = strtoupper(trim((string)$datos["codigo"]));
        $producto->nombre = trim((string)$datos["nombre"]);
        $producto->categoria = trim((string)$datos["categoria"]);
        $producto->precio = round(floatval($datos["precio"]), 2);
        $producto->stock = intval($datos["stock"]);
        $producto->descripcion = trim((string)($datos["descripcion"] ?? ""));

        if ($producto->codigoExiste()) {
            http_response_code(409);
            echo json_encode([
                "estado" => false,
                "mensaje" => "Ya existe un producto con el código " . $producto->codigo . "."
            ]);
            break;
        }

        $ok = $producto->insertar();
        http_response_code($ok ? 201 : 500);
        echo json_encode([
            "estado" => $ok,
            "id" => $producto->id,
            "mensaje" => $ok ? "Producto guardado correctamente" : "No se pudo guardar el producto"
        ]);
        break;

    case "PUT":
        if ($producto->id <= 0) {
            http_response_code(400);
            echo json_encode([
                "estado" => false,
                "mensaje" => "ID de producto no válido"
            ]);
            break;
        }

        $errores = validarDatosProducto($datos);
        if (!empty($errores)) {
            http_response_code(400);
            echo json_encode([
                "estado" => false,
                "mensaje" => implode(" ", $errores)
            ]);
            break;
        }

        $producto->codigo = strtoupper(trim((string)$datos["codigo"]));
        $producto->nombre = trim((string)$datos["nombre"]);
        $producto->categoria = trim((string)$datos["categoria"]);
        $producto->precio = round(floatval($datos["precio"]), 2);
        $producto->stock = intval($datos["stock"]);
        $producto->descripcion = trim((string)($datos["descripcion"] ?? ""));

        if ($producto->codigoExiste($producto->id)) {
            http_response_code(409);
            echo json_encode([
                "estado" => false,
                "mensaje" => "Ya existe otro producto con el código " . $producto->codigo . "."
            ]);
            break;
        }

        $ok = $producto->actualizar();
        http_response_code($ok ? 200 : 500);
        echo json_encode([
            "estado" => $ok,
            "mensaje" => $ok ? "Producto actualizado correctamente" : "No se pudo actualizar el producto"
        ]);
        break;

    case "DELETE":
        if ($producto->id <= 0) {
            http_response_code(400);
            echo json_encode([
                "estado" => false,
                "mensaje" => "ID de producto no válido"
            ]);
            break;
        }

        $ok = $producto->eliminar();
        http_response_code($ok ? 200 : 404);
        echo json_encode([
            "estado" => $ok,
            "mensaje" => $ok ? "Producto eliminado correctamente" : "Producto no encontrado"
        ]);
        break;

    default:
        http_response_code(405);
        echo json_encode([
            "estado" => false,
            "mensaje" => "Método no permitido"
        ]);
}
