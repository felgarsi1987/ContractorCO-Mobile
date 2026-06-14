import { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView,
  ActivityIndicator, Animated, Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Path, Circle, Line, Defs,
  LinearGradient as SvgGradient, Stop,
} from 'react-native-svg';
import { useAuth } from '../../hooks/useAuth';

/* ── Brand palette ── */
const G = {
  bg:        '#030f06',
  emerald:   '#059669',
  emeraldHi: '#34D399',
  border:    'rgba(52,211,153,0.16)',
  borderFoc: 'rgba(52,211,153,0.55)',
  text:      '#ECFDF5',
  textSub:   'rgba(167,243,208,0.55)',
  textMuted: 'rgba(167,243,208,0.32)',
  danger:    '#FCA5A5',
  dangerBg:  'rgba(220,38,38,0.14)',
  dangerBdr: 'rgba(220,38,38,0.28)',
};

const DEMO = [
  { rol: 'Admin',      email: 'admin@contractorco.gov.co',    pass: 'Admin2025*', color: '#059669' },
  { rol: 'Supervisor', email: 'p.suarez@contractorco.gov.co', pass: 'Super2025*', color: '#2563EB' },
  { rol: 'Auditor',    email: 'auditor@contraloria.gov.co',   pass: 'Audit2025*', color: '#7C3AED' },
];

/* ── Shield SVG ── */
function ShieldSVG({ size = 88 }) {
  return (
    <Svg width={size} height={size * 1.16} viewBox="0 0 110 128" fill="none">
      <Defs>
        <SvgGradient id="sg1" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#34D399" stopOpacity="0.95" />
          <Stop offset="100%" stopColor="#059669" stopOpacity="0.9" />
        </SvgGradient>
        <SvgGradient id="sg2" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#0a3520" />
          <Stop offset="100%" stopColor="#052a14" />
        </SvgGradient>
        <SvgGradient id="sgHi" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="rgba(52,211,153,0.28)" />
          <Stop offset="100%" stopColor="transparent" />
        </SvgGradient>
      </Defs>
      <Path
        d="M55 5 L102 22 L102 62 C102 92 55 122 55 122 C55 122 8 92 8 62 L8 22 Z"
        fill="url(#sg2)"
        stroke="url(#sg1)"
        strokeWidth="2"
      />
      <Path
        d="M55 14 L92 28 L92 62 C92 86 55 110 55 110 C55 110 18 86 18 62 L18 28 Z"
        fill="url(#sgHi)"
      />
      <Line x1="55" y1="84" x2="55" y2="52" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <Path d="M55 66 C55 66 40 58 38 44 C38 44 52 40 60 54" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M55 58 C55 58 70 50 72 36 C72 36 58 32 50 46" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ShieldMini() {
  return (
    <Svg width={20} height={23} viewBox="0 0 110 128" fill="none">
      <Defs>
        <SvgGradient id="sm1" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#34D399" />
          <Stop offset="100%" stopColor="#059669" />
        </SvgGradient>
      </Defs>
      <Path d="M55 5 L102 22 L102 62 C102 92 55 122 55 122 C55 122 8 92 8 62 L8 22 Z" fill="url(#sm1)" />
      <Line x1="55" y1="84" x2="55" y2="52" stroke="white" strokeWidth="8" strokeLinecap="round" />
      <Path d="M55 66 C55 66 40 58 38 44 C38 44 52 40 60 54" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M55 58 C55 58 70 50 72 36 C72 36 58 32 50 46" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/* Animated SVG Circle for ring pulse */
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/* ── Orbiting dot ── */
function OrbitDot({ radius, duration, size, reverse = false }) {
  const angle = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(angle, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const rotate = angle.interpolate({
    inputRange: [0, 1],
    outputRange: reverse ? ['360deg', '0deg'] : ['0deg', '360deg'],
  });

  return (
    <Animated.View style={[
      StyleSheet.absoluteFillObject,
      { alignItems: 'center', justifyContent: 'flex-start', transform: [{ rotate }] },
    ]}>
      <View style={{
        marginTop: size / 2 - radius - 3,
        width: 6, height: 6, borderRadius: 3,
        backgroundColor: G.emeraldHi,
        shadowColor: G.emeraldHi,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 4,
        elevation: 4,
      }} />
    </Animated.View>
  );
}

/* ── Concentric rings ── */
function Rings({ pulse }) {
  const SIZE = 280;
  const cx = SIZE / 2;
  const r2opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.14, 0.28] });
  const r3opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.09, 0.20] });

  return (
    <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      {/* Static SVG layer */}
      <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} style={StyleSheet.absoluteFillObject}>
        <Circle cx={cx} cy={cx} r={88} fill="rgba(9,50,22,0.55)" />
        {Array.from({ length: 8 }, (_, i) => (
          <Line key={i} x1={-20 + i * 42} y1={SIZE} x2={60 + i * 42} y2={0}
            stroke="rgba(52,211,153,0.055)" strokeWidth="1" />
        ))}
        {[38, 65, 95, 210, 228, 250].map((x, i) => (
          <Circle key={i} cx={x} cy={[28, 52, 18, 38, 62, 44][i]} r="1.5" fill="rgba(52,211,153,0.2)" />
        ))}
        {/* Inner static ring */}
        <Circle cx={cx} cy={cx} r={70} stroke="rgba(52,211,153,0.22)" strokeWidth="1" fill="none" />
      </Svg>

      {/* Pulsing outer rings */}
      <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} style={StyleSheet.absoluteFillObject} pointerEvents="none">
        <AnimatedCircle cx={cx} cy={cx} r={98} stroke="rgba(52,211,153,255)" strokeWidth="1" fill="none" opacity={r2opacity} />
        <AnimatedCircle cx={cx} cy={cx} r={124} stroke="rgba(52,211,153,255)" strokeWidth="1" fill="none" opacity={r3opacity} />
      </Svg>

      {/* Orbiting dots */}
      <OrbitDot radius={98}  duration={18000} size={SIZE} />
      <OrbitDot radius={124} duration={28000} size={SIZE} reverse />
    </View>
  );
}

/* ── Press-scale button ── */
function ScaleBtn({ onPress, disabled, children, style }) {
  const scale = useRef(new Animated.Value(1)).current;
  const onPressIn  = () => { if (!disabled) Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 60, bounciness: 0 }).start(); };
  const onPressOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 60, bounciness: 0 }).start();
  return (
    <Pressable onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} disabled={disabled}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/* ── Animated-border input ── */
function FocusInput({ value, onChangeText, placeholder, secureTextEntry, keyboardType }) {
  const borderColor = useRef(new Animated.Value(0)).current;
  const onFocus = () => Animated.timing(borderColor, { toValue: 1, duration: 150, useNativeDriver: false }).start();
  const onBlur  = () => Animated.timing(borderColor, { toValue: 0, duration: 150, useNativeDriver: false }).start();
  const bColor = borderColor.interpolate({ inputRange: [0, 1], outputRange: [G.border, G.borderFoc] });

  return (
    <Animated.View style={{ borderWidth: 1, borderColor: bColor, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.04)' }}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={G.textMuted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        autoCorrect={false}
        onFocus={onFocus}
        onBlur={onBlur}
        style={s.input}
      />
    </Animated.View>
  );
}

/* ── Screen ── */
export default function LoginScreen() {
  const { login } = useAuth();
  const insets    = useSafeAreaInsets();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  /* Entrance: card fades + slides up */
  const cardAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(cardAnim, {
      toValue: 1, duration: 420, delay: 80,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);
  const cardEnter = {
    opacity: cardAnim,
    transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }],
  };

  /* Rings pulse */
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sine), useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sine), useNativeDriver: false }),
      ])
    ).start();
  }, []);

  /* Shield float */
  const floatY = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, { toValue: -8, duration: 3000, easing: Easing.inOut(Easing.sine), useNativeDriver: true }),
        Animated.timing(floatY, { toValue: 0,  duration: 3000, easing: Easing.inOut(Easing.sine), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) { setError('Ingresa correo y contraseña.'); return; }
    setLoading(true);
    setError('');
    try {
      const { error: err } = await login(email.trim(), password);
      if (err) {
        const MAP = {
          'Invalid login credentials': 'Correo o contraseña incorrectos.',
          'Email not confirmed': 'Confirma tu correo antes de ingresar.',
          'Too many requests': 'Demasiados intentos. Espera un momento.',
        };
        setError(MAP[err.message] || err.message);
      }
    } catch {
      setError('Error de conexión. Verifica tu red.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: G.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[s.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Hero ── */}
          <View style={s.hero}>
            <Rings pulse={pulse} />
            <Animated.View style={[s.shieldWrap, { transform: [{ translateY: floatY }] }]}>
              <ShieldSVG size={88} />
            </Animated.View>
          </View>

          {/* ── Login card ── */}
          <Animated.View style={[s.card, cardEnter]}>
            <View style={s.logoRow}>
              <View style={s.logoMark}><ShieldMini /></View>
              <View>
                <Text style={s.logoName}>ContralControl</Text>
                <Text style={s.logoSub}>Gestión de Contratistas</Text>
              </View>
            </View>

            <Text style={s.title}>
              {'Bienvenido de '}
              <Text style={s.accent}>vuelta</Text>
            </Text>
            <Text style={s.subtitle}>Ingresa tus credenciales institucionales para continuar.</Text>

            <View style={s.field}>
              <Text style={s.label}>Correo institucional</Text>
              <FocusInput
                value={email}
                onChangeText={setEmail}
                placeholder="usuario@entidad.gov.co"
                keyboardType="email-address"
              />
            </View>

            <View style={s.field}>
              <Text style={s.label}>Contraseña</Text>
              <FocusInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••••"
                secureTextEntry
              />
            </View>

            {!!error && (
              <View style={s.errorBox}>
                <Text style={s.errorText}>⚠ {error}</Text>
              </View>
            )}

            <ScaleBtn onPress={handleLogin} disabled={loading} style={s.btn}>
              {loading
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={s.btnText}>Ingresar al sistema</Text>}
            </ScaleBtn>
          </Animated.View>

          {/* ── Demo ── */}
          <Animated.View style={[s.demo, cardEnter]}>
            <Text style={s.demoHdr}>🔒  Acceso de demostración</Text>
            {DEMO.map(({ rol, email: de, pass, color }, i) => (
              <DemoRow
                key={de}
                rol={rol}
                email={de}
                color={color}
                isLast={i === DEMO.length - 1}
                onPress={() => { setEmail(de); setPassword(pass); }}
              />
            ))}
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function DemoRow({ rol, email, color, isLast, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const pressIn  = () => Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 60, bounciness: 0 }).start();
  const pressOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 60, bounciness: 0 }).start();
  return (
    <Pressable onPress={onPress} onPressIn={pressIn} onPressOut={pressOut}>
      <Animated.View style={[s.demoRow, !isLast && s.demoRowDivider, { transform: [{ scale }] }]}>
        <View style={[s.badge, { backgroundColor: color + '22' }]}>
          <Text style={[s.badgeText, { color }]}>{rol.toUpperCase()}</Text>
        </View>
        <Text style={s.demoEmail} numberOfLines={1}>{email}</Text>
        <Text style={s.demoArrow}>↗</Text>
      </Animated.View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  scroll: { alignItems: 'center', paddingHorizontal: 20, gap: 14 },

  hero: { width: 280, height: 280, alignItems: 'center', justifyContent: 'center' },
  shieldWrap: {
    position: 'absolute',
    shadowColor: '#34D399',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 8,
  },

  card: {
    width: '100%', maxWidth: 420,
    backgroundColor: 'rgba(3,16,8,0.82)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.14)',
    padding: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 12,
  },

  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  logoMark: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: '#059669',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 4,
  },
  logoName: { color: G.text, fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },
  logoSub:  { color: G.textMuted, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 1 },

  title:    { color: G.text, fontSize: 22, fontWeight: '700', letterSpacing: -0.4, marginBottom: 6 },
  accent:   { color: G.emeraldHi },
  subtitle: { color: G.textSub, fontSize: 13, lineHeight: 19, marginBottom: 20 },

  field: { marginBottom: 14 },
  label: { fontSize: 10, fontWeight: '700', color: G.textSub, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 5 },
  input: { padding: 11, fontSize: 13, color: G.text },

  errorBox: {
    backgroundColor: G.dangerBg, borderWidth: 1, borderColor: G.dangerBdr,
    borderRadius: 8, padding: 10, marginBottom: 12,
  },
  errorText: { color: G.danger, fontSize: 12 },

  btn: {
    backgroundColor: G.emerald,
    borderRadius: 9, paddingVertical: 13,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 4, minHeight: 46,
    shadowColor: G.emerald,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '700', letterSpacing: -0.2 },

  demo: {
    width: '100%', maxWidth: 420,
    borderWidth: 1, borderColor: 'rgba(52,211,153,0.1)',
    borderRadius: 12, overflow: 'hidden',
  },
  demoHdr: {
    paddingHorizontal: 14, paddingVertical: 9,
    backgroundColor: 'rgba(52,211,153,0.05)',
    borderBottomWidth: 1, borderBottomColor: 'rgba(52,211,153,0.08)',
    fontSize: 10, fontWeight: '700',
    color: 'rgba(167,243,208,0.4)',
    letterSpacing: 0.8, textTransform: 'uppercase',
  },
  demoRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10, gap: 10,
  },
  demoRowDivider: { borderBottomWidth: 1, borderBottomColor: 'rgba(52,211,153,0.07)' },
  badge:     { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, minWidth: 70, alignItems: 'center' },
  badgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.4 },
  demoEmail: { flex: 1, fontSize: 11, color: 'rgba(167,243,208,0.6)' },
  demoArrow: { fontSize: 12, color: 'rgba(167,243,208,0.28)' },
});
