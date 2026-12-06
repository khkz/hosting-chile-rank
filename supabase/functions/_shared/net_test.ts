import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isPrivateIp, normalizeDomain } from "./net.ts";

Deno.test("normalizeDomain acepta dominios públicos y limpia esquema y ruta", () => {
  assertEquals(normalizeDomain("https://www.Ejemplo.cl/planes?x=1"), "ejemplo.cl");
  assertEquals(normalizeDomain("www.ejemplo.cl", { keepWww: true }), "www.ejemplo.cl");
});

Deno.test("normalizeDomain rechaza IPs, hosts internos e inyección de líneas", () => {
  for (const bad of ["127.0.0.1", "localhost", "servidor.internal", "ejemplo.cl\r\notro.cl", "ejemplo.cl:8080", "a b.cl", "", 42]) {
    assertEquals(normalizeDomain(bad), null);
  }
});

Deno.test("isPrivateIp marca redes internas y deja pasar direcciones públicas", () => {
  for (const ip of ["10.0.0.1", "127.0.0.1", "169.254.169.254", "172.16.5.4", "192.168.1.1", "100.64.0.1", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1"]) {
    assertEquals(isPrivateIp(ip), true, ip);
  }
  for (const ip of ["8.8.8.8", "190.98.200.1", "2606:4700::1111"]) {
    assertEquals(isPrivateIp(ip), false, ip);
  }
});
