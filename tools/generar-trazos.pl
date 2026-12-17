#!/usr/bin/perl
# Genera los trazos decorativos del sitio: globo y escalas de la portada, y meridianos de "Cómo trabajamos".
# Uso, desde la raíz del repositorio: perl tools/generar-trazos.pl
# Git para Windows ya incluye Perl. Solo hace falta volver a ejecutarlo si cambia el dibujo o el color.
use strict; use warnings;
my $PI = 3.14159265358979; my $COLOR = '#8fc1e8';
sub guardar { my ($f, $t) = @_; open my $h, '>', "assets/images/$f" or die $!; print $h "$t\n"; close $h }
sub marco { qq{<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="1000" height="1000"><g fill="none" stroke="$COLOR">$_[0]</g></svg>} }

# Globo: proyección ortográfica de meridianos y paralelos cada 10 grados, vista desde 18 grados norte
my ($R, $LAT0) = (292, 18 * $PI / 180);
sub punto { my ($la, $lo) = map { $_ * $PI / 180 } @_;
  my $z = sin($LAT0) * sin($la) + cos($LAT0) * cos($la) * cos($lo);
  ($R * cos($la) * sin($lo), -$R * (cos($LAT0) * sin($la) - sin($LAT0) * cos($la) * cos($lo)), $z) }
sub linea { my ($d, $abierta) = ('', 0);
  for my $p (@_) { my ($x, $y, $z) = punto(@$p);
    if ($z < 0) { $abierta = 0; next }
    $d .= sprintf '%s%.1f %.1f', ($abierta ? 'L' : 'M'), $x, $y; $abierta = 1 }
  $d }
my ($fina, $gruesa) = ('', '');
for (my $lo = -180; $lo < 180; $lo += 10) { my $d = linea(map { [$_ * 5, $lo] } -16 .. 16); if ($lo % 30) { $fina .= $d } else { $gruesa .= $d } }
for (my $la = -80; $la <= 80; $la += 10) { my $d = linea(map { [$la, $_ * 5] } -36 .. 36); if ($la % 30) { $fina .= $d } else { $gruesa .= $d } }
guardar('globo.svg', marco(qq{<g transform="rotate(16)"><path opacity=".38" stroke-width=".8" d="$fina"/><path opacity=".85" stroke-width="1.1" d="$gruesa"/><circle r="$R" stroke-width="1.6"/></g>}));

# Escalas graduadas, como el borde de una carta náutica
sub escala { my ($archivo, $r, $paso, $largo) = @_; my ($m, $M) = ('', '');
  for (my $g = 0; $g < 360; $g += $paso) { my $a = $g * $PI / 180; my $mayor = !($g % 10) && $g == int $g; my $l = $mayor ? $largo * 2 : $largo;
    my $d = sprintf 'M%.1f %.1fL%.1f %.1f', $r * cos $a, $r * sin $a, ($r + $l) * cos $a, ($r + $l) * sin $a;
    if ($mayor) { $M .= $d } else { $m .= $d } }
  guardar($archivo, marco(qq{<circle r="$r" opacity=".5"/><path opacity=".45" d="$m"/><path opacity=".9" stroke-width="1.3" d="$M"/>})) }
escala('escala-interior.svg', 332, 2, 9);
escala('escala-exterior.svg', 420, 1, 12);

# Meridianos: curvos como en la esfera a la izquierda, rectos y parejos como las columnas de un libro a la derecha
my ($W, $H, $N) = (1200, 240, 44); my $g = '';
for my $i (0 .. $N) { my $u = $i / $N; my $x = $W * $u; my $c = 170 * (1 - $u) ** 2.2;
  $g .= sprintf 'M%.0f 0Q%.0f 120 %.0f 240', $x + $c * .55, $x - $c, $x + $c * .55 }
$g .= sprintf 'M0 %.0fH%d', $_ * $H / 6, $W for 1 .. 5;
guardar('meridianos.svg', qq{<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 $W $H" width="$W" height="$H" preserveAspectRatio="none"><path fill="none" stroke="$COLOR" stroke-width="1" opacity=".7" d="$g"/></svg>});
