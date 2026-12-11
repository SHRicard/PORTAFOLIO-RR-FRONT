import { type ReactNode, useEffect, useState, useSyncExternalStore } from 'react';
import {
  Image,
  type ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  css,
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, LinearGradient, Mask, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors } from '@/themes/mi-universo/colors';
import { fonts } from '@/themes/mi-universo/fonts';

const LOGO: ImageSourcePropType = require('@/assets/LOGO-RR/branch/png/logo/branch-logo-arbol-1-fondo-oscuro-600w.png');
const LOGO_ALT = 'Ricardo Ramirez — Full-stack developer';
const LOGO_RATIO = 122 / 600;
const LOGO_W = 200;
const LOGO_MOVIL_W = 160;

/** Secciones del menú: nombre + trazo del ícono (viewBox 24×24). */
const SECCIONES = [
  { label: 'Sobre mí', icono: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1.5-4 4.5-6 8-6s6.5 2 8 6' },
  { label: 'Proyectos', icono: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { label: 'Experiencia', icono: 'M3 8h18v11H3zM9 8V5h6v3M3 13h18' },
  { label: 'Blog', icono: 'M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3' },
  { label: 'Contacto', icono: 'M3 6h18v12H3zM3 7l9 6 9-6' },
] as const;

const CV_LABEL = 'Descargar CV';

// Breakpoint del proyecto: debajo es móvil.
const BP_TABLET = 768;

// El contenido ocupa el 90% del ancho: 5% libre a cada lado.
const LAYOUT_ANCHO = 0.9;
const LAYOUT_MARGEN = '5%';

// Menú: barra con un hueco curvo y un círculo levantado sobre la sección activa.
const MENU_H = 64;
const MENU_RADIO = 20;
const MENU_ITEM_W = 92;
// Escritorio: aire a los costados para que el hueco de la primera y la última no pise las esquinas.
const MENU_PAD = 18;
const MENU_W = MENU_ITEM_W * SECCIONES.length + MENU_PAD * 2;
const MENU_ABAJO_MOVIL = 14;
const ICONO = 22;
const ICONO_TOP = 12;
const NOMBRE_TOP = 40;
// Cuánto sube el ícono de la barra mientras se funde dentro del círculo.
const SUBIDA = 10;

// Círculo: su centro queda apenas debajo del borde de arriba de la barra.
const CIRCULO = 50;
const CIRCULO_BORDE = 1.5;
const CIRCULO_CY = 2;

// Hueco: arco que rodea al círculo con 7px de aire, unido a la barra por dos curvas suaves.
const HUECO_R = CIRCULO / 2 + 7;
const HUECO_CURVA = 10;
const HUECO_DX = Math.sqrt((HUECO_R + HUECO_CURVA) ** 2 - (HUECO_CURVA - CIRCULO_CY) ** 2);
const TANGENTE_DX = (HUECO_DX * HUECO_R) / (HUECO_R + HUECO_CURVA);
const TANGENTE_DY = CIRCULO_CY + ((HUECO_CURVA - CIRCULO_CY) * HUECO_R) / (HUECO_R + HUECO_CURVA);
// El borde de 1px va centrado en medio píxel para que se vea nítido.
const TRAZO_Y = 0.5;

const ID_HUECO = 'mi-universo-menu-hueco';
const ID_RECORTE = 'mi-universo-menu-recorte';
const ID_CV_LUZ = 'mi-universo-cv-luz';
const ID_CV_BRILLO = 'mi-universo-cv-brillo';

// Cambio de sección: suave y sin rebote, igual en el círculo, el hueco, los íconos y los nombres.
const SUAVE_MS = 450;
const SUAVE = { duration: SUAVE_MS, easing: Easing.bezier(0.22, 1, 0.36, 1) };
const SUAVE_CSS = 'cubic-bezier(0.22, 1, 0.36, 1)';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Borde del hueco centrado en x: baja desde el hombro izquierdo, abraza el círculo y sube al derecho. */
function curvaHueco(x: number): string {
  'worklet';
  const y = TRAZO_Y;
  return (
    `L ${x - HUECO_DX} ${y} ` +
    `A ${HUECO_CURVA} ${HUECO_CURVA} 0 0 1 ${x - TANGENTE_DX} ${y + TANGENTE_DY} ` +
    `A ${HUECO_R} ${HUECO_R} 0 0 0 ${x + TANGENTE_DX} ${y + TANGENTE_DY} ` +
    `A ${HUECO_CURVA} ${HUECO_CURVA} 0 0 1 ${x + HUECO_DX} ${y}`
  );
}

const sinSuscripcion = () => () => {};

/** false en el render del servidor y en la hidratación; true después, ya en el navegador. */
function useEnCliente(): boolean {
  return useSyncExternalStore(
    sinSuscripcion,
    () => true,
    () => false,
  );
}

export function Navegacion() {
  const enCliente = useEnCliente();
  const { width } = useWindowDimensions();
  const [activo, setActivo] = useState(0);

  // En el servidor el ancho es 0 (saldría la versión móvil) y no coincidiría con el navegador.
  if (!enCliente) return null;

  if (width < BP_TABLET) {
    return (
      <>
        <View style={[styles.logoMovil, styles.logoLuz]}>
          <Image source={LOGO} alt={LOGO_ALT} resizeMode="contain" style={styles.logoImagen} />
        </View>
        <View style={styles.accionesMovil}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={CV_LABEL}
            style={[styles.pildora, styles.pildoraGlass, styles.pildoraMovil]}>
            <BrilloGlass />
            <Text style={[styles.pildoraTexto, styles.textoFuerte]}>CV</Text>
            <IconoDescarga size={13} />
          </Pressable>
        </View>
        <Menu movil ancho={width * LAYOUT_ANCHO} activo={activo} onElegir={setActivo} />
      </>
    );
  }

  return (
    <>
      <View style={[styles.logo, styles.logoLuz]}>
        <Image source={LOGO} alt={LOGO_ALT} resizeMode="contain" style={styles.logoImagen} />
      </View>
      <View style={styles.acciones}>
        <Pildora label={CV_LABEL} icono={<IconoDescarga size={14} />} />
      </View>
      <Menu movil={false} ancho={MENU_W} activo={activo} onElegir={setActivo} />
    </>
  );
}

type PildoraProps = {
  label: string;
  icono: ReactNode;
};

function Pildora({ label, icono }: PildoraProps) {
  const [hover, setHover] = useState(false);
  return (
    <Pressable
      accessibilityRole="link"
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={[styles.pildora, styles.pildoraGlass, hover && styles.pildoraHover]}>
      <BrilloGlass />
      <Text style={styles.pildoraTexto}>{label}</Text>
      {icono}
    </Pressable>
  );
}

/** Vidrio: una luz violeta que viaja de lado a lado por arriba y un reflejo blanco fijo en la mitad de arriba. */
function BrilloGlass() {
  return (
    <View style={styles.brilloGlass}>
      <Animated.View style={animados.luzCv}>
        <Svg width="100%" height="100%" aria-hidden>
          <Defs>
            <RadialGradient id={ID_CV_LUZ} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={colors.violet} stopOpacity={0.6} />
              <Stop offset="1" stopColor={colors.violet} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${ID_CV_LUZ})`} />
        </Svg>
      </Animated.View>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} aria-hidden>
        <Defs>
          <LinearGradient id={ID_CV_BRILLO} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.white} stopOpacity={0.16} />
            <Stop offset="0.55" stopColor={colors.white} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${ID_CV_BRILLO})`} />
      </Svg>
    </View>
  );
}

type MenuProps = {
  movil: boolean;
  /** Ancho esperado de la barra; apenas se mide, manda el ancho real. */
  ancho: number;
  activo: number;
  onElegir: (indice: number) => void;
};

function Menu({ movil, ancho, activo, onElegir }: MenuProps) {
  // Sección de la que sale el círculo: su ícono se apaga mientras entra el de la nueva.
  const [desde, setDesde] = useState(activo);
  const [medido, setMedido] = useState<number | null>(null);
  const posicion = useSharedValue(activo);

  const anchoBarra = medido ?? ancho;
  const pad = movil ? 0 : MENU_PAD;
  const itemW = (anchoBarra - pad * 2) / SECCIONES.length;

  useEffect(() => {
    posicion.set(withTiming(activo, SUAVE));
  }, [activo, posicion]);

  const elegir = (indice: number) => {
    setDesde(activo);
    onElegir(indice);
  };

  // El hueco y el círculo siguen a la misma posición: viajan juntos de una sección a otra.
  const borde = useAnimatedProps(() => {
    const x = pad + itemW * (posicion.get() + 0.5);
    return { d: `M ${x - HUECO_DX} ${TRAZO_Y} ${curvaHueco(x)}` };
  });
  const corte = useAnimatedProps(() => {
    const x = pad + itemW * (posicion.get() + 0.5);
    return { d: `M ${x - HUECO_DX} -2 ${curvaHueco(x)} L ${x + HUECO_DX} -2 Z` };
  });
  const circulo = useAnimatedStyle(() => ({
    transform: [{ translateX: pad + itemW * (posicion.get() + 0.5) - CIRCULO / 2 }],
  }));

  const barra = (
    <View
      role="navigation"
      aria-label="Principal"
      onLayout={(e) => setMedido(e.nativeEvent.layout.width)}
      style={[styles.menu, movil ? styles.menuMovil : styles.menuEscritorio]}>
      <Svg width={anchoBarra} height={MENU_H} style={styles.menuFondo} aria-hidden>
        <Defs>
          <ClipPath id={ID_RECORTE}>
            <Rect x={0} y={0} width={anchoBarra} height={MENU_H} rx={MENU_RADIO} />
          </ClipPath>
          {/* Máscara: blanco = barra visible; la forma del hueco va en negro y la recorta. */}
          <Mask id={ID_HUECO} maskUnits="userSpaceOnUse" x={0} y={0} width={anchoBarra} height={MENU_H}>
            <Rect x={0} y={0} width={anchoBarra} height={MENU_H} fill={colors.white} />
            <AnimatedPath animatedProps={corte} fill={colors.background} />
          </Mask>
        </Defs>
        <Rect
          x={TRAZO_Y}
          y={TRAZO_Y}
          width={anchoBarra - 1}
          height={MENU_H - 1}
          rx={MENU_RADIO - TRAZO_Y}
          fill={colors.dockFill}
          stroke={colors.dockBorder}
          mask={`url(#${ID_HUECO})`}
        />
        <AnimatedPath
          animatedProps={borde}
          fill="none"
          stroke={colors.dockBorder}
          clipPath={`url(#${ID_RECORTE})`}
        />
      </Svg>

      {SECCIONES.map((seccion, i) => (
        <ItemMenu
          key={seccion.label}
          label={seccion.label}
          icono={seccion.icono}
          indice={i}
          posicion={posicion}
          activo={i === activo}
          movil={movil}
          onPress={() => elegir(i)}
        />
      ))}

      <Animated.View style={[styles.circulo, circulo]}>
        {SECCIONES.map(
          (seccion, i) =>
            (i === activo || i === desde) && (
              <IconoEnCirculo key={seccion.label} d={seccion.icono} indice={i} posicion={posicion} />
            ),
        )}
      </Animated.View>
    </View>
  );

  return movil ? barra : <View style={styles.menuFijo}>{barra}</View>;
}

type ItemMenuProps = {
  label: string;
  icono: string;
  indice: number;
  posicion: SharedValue<number>;
  activo: boolean;
  movil: boolean;
  onPress: () => void;
};

function ItemMenu({ label, icono, indice, posicion, activo, movil, onPress }: ItemMenuProps) {
  const [hover, setHover] = useState(false);

  // El ícono de la barra se apaga y sube mientras el círculo pasa por encima.
  const apagado = useAnimatedStyle(() => {
    const lejos = Math.min(Math.abs(posicion.get() - indice), 1);
    return { opacity: lejos, transform: [{ translateY: (lejos - 1) * SUBIDA }] };
  });

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityState={{ selected: activo }}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={styles.itemMenu}>
      <Animated.View style={[styles.iconoMenu, apagado]}>
        <View style={[styles.iconoHover, hover && styles.iconoArriba]}>
          <IconoSeccion d={icono} size={ICONO} color={colors.textMuted} />
        </View>
      </Animated.View>
      <Text
        numberOfLines={1}
        style={[styles.nombre, movil && styles.nombreMovil, hover && styles.nombreHover, activo && styles.nombreActivo]}>
        {label}
      </Text>
    </Pressable>
  );
}

type IconoEnCirculoProps = {
  d: string;
  indice: number;
  posicion: SharedValue<number>;
};

/** Ícono violeta dentro del círculo: aparece cuando el círculo llega a su sección. */
function IconoEnCirculo({ d, indice, posicion }: IconoEnCirculoProps) {
  const visible = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(Math.abs(posicion.get() - indice) * 2, 1),
  }));

  return (
    <Animated.View style={[styles.iconoCirculo, visible]}>
      <IconoSeccion d={d} size={ICONO} color={colors.violet} />
    </Animated.View>
  );
}

function IconoSeccion({ d, size, color }: { d: string; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={d} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IconoDescarga({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14" aria-hidden>
      <Path d="M7 1v8M3.5 5.5L7 9l3.5-3.5M1.5 12.5h11" fill="none" stroke={colors.text} strokeWidth={1.8} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  // Escritorio y tablet
  logo: {
    position: 'absolute',
    top: 20,
    left: LAYOUT_MARGEN,
    width: LOGO_W,
    height: LOGO_W * LOGO_RATIO,
  },
  // Luz suave y difuminada del violeta del template alrededor del logo.
  // Va en el contenedor: en web, puesta en la Image queda recortada por su caja y se ve un rectángulo.
  logoLuz: {
    filter: `drop-shadow(0 0 6px ${colors.violetGlow}) drop-shadow(0 0 18px ${colors.violetLuz})`,
  },
  logoImagen: {
    width: '100%',
    height: '100%',
  },
  acciones: {
    position: 'absolute',
    top: 20,
    right: LAYOUT_MARGEN,
    flexDirection: 'row',
    gap: 8,
  },
  pildora: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
    transitionProperty: 'transform, box-shadow',
    transitionDuration: '250ms',
  },
  // Vidrio con luz violeta, como las cards: fondo translúcido, borde violeta y halo.
  pildoraGlass: {
    backgroundColor: colors.glassFill,
    borderColor: colors.glassBorder,
    backdropFilter: 'blur(14px) saturate(140%)',
    boxShadow: `0 0 18px ${colors.violetLuz}, inset 0 1px 0 ${colors.glassBrillo}`,
  },
  pildoraHover: {
    transform: [{ translateY: -1 }],
    boxShadow: `0 0 26px ${colors.violetGlow}, inset 0 1px 0 ${colors.glassBrillo}`,
  },
  brilloGlass: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
  pildoraTexto: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
  },
  textoFuerte: {
    fontFamily: fonts.semiBold,
    color: colors.white,
  },

  // Menú (todas las pantallas)
  menuFijo: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 28,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  menu: {
    height: MENU_H,
    flexDirection: 'row',
    filter: `drop-shadow(0 16px 40px ${colors.dockShadow})`,
  },
  menuEscritorio: {
    width: MENU_W,
    paddingHorizontal: MENU_PAD,
  },
  menuMovil: {
    position: 'absolute',
    left: LAYOUT_MARGEN,
    right: LAYOUT_MARGEN,
    bottom: MENU_ABAJO_MOVIL,
  },
  menuFondo: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  itemMenu: {
    flex: 1,
    minWidth: 0,
    height: MENU_H,
  },
  iconoMenu: {
    position: 'absolute',
    top: ICONO_TOP,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  iconoHover: {
    transitionProperty: 'transform',
    transitionDuration: '250ms',
  },
  iconoArriba: {
    transform: [{ translateY: -2 }],
  },
  nombre: {
    position: 'absolute',
    top: NOMBRE_TOP,
    left: 2,
    right: 2,
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    color: colors.textMuted,
    transitionProperty: 'color, text-shadow',
    transitionDuration: `${SUAVE_MS}ms`,
    transitionTimingFunction: SUAVE_CSS,
  },
  nombreMovil: {
    fontSize: 10,
  },
  nombreHover: {
    color: colors.text,
  },
  // El nombre de la sección activa se prende: violeta claro con brillo, debajo del círculo.
  nombreActivo: {
    color: colors.violetLight,
    textShadowColor: colors.violetGlow,
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 0 },
  },
  circulo: {
    position: 'absolute',
    top: CIRCULO_CY - CIRCULO / 2,
    left: 0,
    width: CIRCULO,
    height: CIRCULO,
    borderRadius: CIRCULO / 2,
    borderWidth: CIRCULO_BORDE,
    borderColor: colors.violet,
    backgroundColor: colors.dockFill,
    boxShadow: `0 0 14px ${colors.violetGlow}`,
    pointerEvents: 'none',
  },
  iconoCirculo: {
    position: 'absolute',
    top: (CIRCULO - CIRCULO_BORDE * 2 - ICONO) / 2,
    left: (CIRCULO - CIRCULO_BORDE * 2 - ICONO) / 2,
    filter: `drop-shadow(0 0 6px ${colors.violetGlow})`,
  },

  // Móvil
  logoMovil: {
    position: 'absolute',
    top: 18,
    left: LAYOUT_MARGEN,
    width: LOGO_MOVIL_W,
    height: LOGO_MOVIL_W * LOGO_RATIO,
  },
  accionesMovil: {
    position: 'absolute',
    top: 14,
    right: LAYOUT_MARGEN,
    flexDirection: 'row',
    gap: 6,
  },
  pildoraMovil: {
    paddingHorizontal: 12,
    gap: 6,
  },
});

// La luz del botón CV va y viene por arriba del vidrio, sin parar.
const LUZ_CV_VIAJE = css.keyframes({
  from: { left: '-45%' },
  to: { left: '75%' },
});

const animados = css.create({
  // Elipse de luz centrada en el borde de arriba del botón: solo se ve su mitad de abajo.
  luzCv: {
    position: 'absolute',
    top: '-110%',
    width: '70%',
    height: '220%',
    animationName: LUZ_CV_VIAJE,
    animationDuration: '4s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    animationDirection: 'alternate',
  },
});
