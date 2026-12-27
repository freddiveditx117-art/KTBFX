import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  Image,
  Alert,
  Linking,
  BackHandler,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, LEVEL_COLORS, RADIUS } from './src/theme';
import {
  APK_DOWNLOAD_URL,
  DEFAULT_VIDEO_ID,
  Move,
  achievementLevels,
  artLabels,
  categories,
  exerciseVideoFor,
  galleryPhotos,
  moves,
  photoByArt,
  photoCreditByArt,
} from './src/data/exercises';

type Tab = 'home' | 'library' | 'photos' | 'routine' | 'music' | 'progress' | 'profile';

const HERO_IMG = require('./assets/hero-kettlebell.jpg');
const RACK_IMG = require('./assets/kettlebell-rack.jpg');
const MUSIC_IMG = require('./assets/music-pulse.jpg');
const APP_ICON = require('./assets/icon.png');
const ABS_FILL = { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0 };

const NAV_ITEMS: [Tab, string, string][] = [
  ['home', 'Inicio', '⌂'],
  ['library', 'Ejercicios', '▦'],
  ['photos', 'Fotos', '▧'],
  ['routine', 'Rutina', '◷'],
  ['music', 'Música', '♫'],
  ['progress', 'Progreso', '▲'],
  ['profile', 'Perfil', '●'],
];

const QUICK_CATEGORIES = [
  { category: 'Piernas', title: 'PIERNAS', subtitle: 'Fuerza y estabilidad', icon: '⬊' },
  { category: 'Espalda', title: 'ESPALDA', subtitle: 'Control y postura', icon: '⬋' },
  { category: 'Potencia', title: 'POTENCIA', subtitle: 'Técnica y cadera', icon: '↗' },
  { category: 'Transporte y agarre', title: 'AGARRE', subtitle: 'Estabilidad total', icon: '↑' },
];

const TIMER_PRESETS = [
  { label: 'Tabata 20/10', work: 20, rest: 10 },
  { label: '30/30', work: 30, rest: 30 },
  { label: '40/20', work: 40, rest: 20 },
  { label: '45/15', work: 45, rest: 15 },
];

const LEVEL_FILTERS = ['Todos', 'Principiante', 'Intermedio', 'Avanzado'];

function LevelBadge({ level }: { level: string }) {
  const palette = LEVEL_COLORS[level] || LEVEL_COLORS.Intermedio;
  return (
    <View style={[s.levelBadge, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Text style={[s.levelBadgeText, { color: palette.text }]}>{level.toUpperCase()}</Text>
    </View>
  );
}

function MovementArt({
  move,
  large = false,
  compact = false,
}: {
  move: Move;
  large?: boolean;
  compact?: boolean;
}) {
  return (
    <View style={[s.artPanel, large && s.artPanelLarge, compact && s.artPanelCompact]}>
      <Image
        source={{ uri: photoByArt[move.artKey] || photoByArt.power }}
        style={s.realExercisePhoto}
        resizeMode="cover"
      />
      <View style={[s.photoShade, large && s.photoShadeLarge]} />
      {!compact && (
        <View style={s.artTopRow}>
          <LevelBadge level={move.level} />
          <Image source={APP_ICON} style={s.exerciseLogo} resizeMode="contain" />
        </View>
      )}
      {!compact && (
        <View style={s.artBottomBlock}>
          <Text style={s.photoReference}>
            {artLabels[move.artKey] || move.category.toUpperCase()} · REFERENCIA
          </Text>
          <Text style={[s.photoTitle, large && s.photoTitleLarge]} numberOfLines={2}>
            {move.name}
          </Text>
          <Text style={s.photoCredit} numberOfLines={1}>
            {photoCreditByArt[move.artKey] || 'Wikimedia Commons'}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function App() {
  const { width: screenWidth } = useWindowDimensions();
  const isPhoneLayout = screenWidth < 600;
  const isWideLayout = screenWidth >= 1100;
  const [tab, setTab] = useState<Tab>('home');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todos');
  const [levelFilter, setLevelFilter] = useState('Todos');
  const [selected, setSelected] = useState<Move | null>(null);
  const [name, setName] = useState('');
  const [logged, setLogged] = useState(false);
  const [profile, setProfile] = useState('');
  const [sessions, setSessions] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [routine, setRoutine] = useState<string[]>(['m0', 'm10', 'm42']);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [timerMode, setTimerMode] = useState<'stopwatch' | 'interval'>('interval');
  const [workDuration, setWorkDuration] = useState(30);
  const [restDuration, setRestDuration] = useState(30);
  const [intervalRemaining, setIntervalRemaining] = useState(30);
  const [intervalPhase, setIntervalPhase] = useState<'work' | 'rest'>('work');
  const [rounds, setRounds] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [videoId, setVideoId] = useState(DEFAULT_VIDEO_ID);
  const [videoInput, setVideoInput] = useState('');
  const [loaded, setLoaded] = useState(false);

  const webHistoryReady = useRef(false);
  const webRouteRef = useRef('home|');
  const timerTickRef = useRef(0);
  const timerRemainderRef = useRef(0);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [tab, selected]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const initial = { ktbfx: true, tab: 'home', selectedId: null };
    window.history.replaceState(initial, '', window.location.href);
    webRouteRef.current = 'home|';
    webHistoryReady.current = true;
    const onPopState = (event: PopStateEvent) => {
      if (event.state?.ktbfx) {
        const nextTab = (event.state.tab || 'home') as Tab;
        const nextId = event.state.selectedId || '';
        webRouteRef.current = nextTab + '|' + nextId;
        setTab(nextTab);
        setSelected(nextId ? moves.find((m) => m.id === nextId) || null : null);
        setQuery('');
        setCategory('Todos');
        setLevelFilter('Todos');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || !webHistoryReady.current) return;
    const route = tab + '|' + (selected?.id || '');
    if (route === webRouteRef.current) return;
    window.history.pushState({ ktbfx: true, tab, selectedId: selected?.id || null }, '', window.location.href);
    webRouteRef.current = route;
  }, [tab, selected]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (selected) {
        setSelected(null);
        return true;
      }
      if (tab !== 'home') {
        setTab('home');
        setQuery('');
        setCategory('Todos');
        setLevelFilter('Todos');
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [selected, tab]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('ktbfx-v2');
        if (raw) {
          const d = JSON.parse(raw);
          setLogged(!!d.logged);
          setProfile(d.profile || '');
          setSessions(d.sessions || []);
          setFavorites(d.favorites || []);
          setRoutine(d.routine || ['m0', 'm10', 'm42']);
        }
      } catch (_e) {
        // Keep defaults if local storage cannot be read
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(
        'ktbfx-v2',
        JSON.stringify({ logged, profile, sessions, favorites, routine }),
      ).catch(() => {});
    }
  }, [loaded, logged, profile, sessions, favorites, routine]);

  useEffect(() => {
    if (!running) {
      timerTickRef.current = 0;
      timerRemainderRef.current = 0;
      return;
    }
    timerTickRef.current = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const delta = Math.max(0, now - timerTickRef.current);
      timerTickRef.current = now;
      timerRemainderRef.current += delta;
      const wholeSeconds = Math.floor(timerRemainderRef.current / 1000);
      if (wholeSeconds < 1) return;
      timerRemainderRef.current -= wholeSeconds * 1000;
      if (timerMode === 'stopwatch') {
        setSeconds((v) => v + wholeSeconds);
        return;
      }
      setIntervalRemaining((v) => {
        const left = v - wholeSeconds;
        if (left > 0) return left;
        if (intervalPhase === 'work') {
          setIntervalPhase('rest');
          if (soundEnabled) {
            Speech.stop();
            Speech.speak('Termina el intervalo. Tiempo de descanso.', { language: 'es-ES', rate: 0.95 });
          }
          return Math.max(0, restDuration + left);
        }
        setIntervalPhase('work');
        setRounds((n) => n + 1);
        if (soundEnabled) {
          Speech.stop();
          Speech.speak('Termina el descanso. Comienza la siguiente ronda.', { language: 'es-ES', rate: 0.95 });
        }
        return Math.max(0, workDuration + left);
      });
    }, 200);
    return () => clearInterval(id);
  }, [running, timerMode, intervalPhase, restDuration, workDuration, soundEnabled]);

  const filtered = useMemo(
    () =>
      moves.filter(
        (m) =>
          (category === 'Todos' || m.category === category) &&
          (levelFilter === 'Todos' || m.level === levelFilter) &&
          (m.name.toLowerCase().includes(query.toLowerCase()) ||
            m.focus.toLowerCase().includes(query.toLowerCase()) ||
            m.category.toLowerCase().includes(query.toLowerCase())),
      ),
    [query, category, levelFilter],
  );

  const fmt = (n: number) =>
    `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

  const achievementIndex = achievementLevels.reduce(
    (best, item, i) => (sessions.length >= item.sessions ? i : best),
    -1,
  );
  const currentAchievement = achievementIndex >= 0 ? achievementLevels[achievementIndex] : null;
  const nextAchievement = achievementLevels[achievementIndex + 1] || null;
  const achievementProgress = nextAchievement
    ? Math.min(100, Math.round((sessions.length / nextAchievement.sessions) * 100))
    : 100;

  const activePhaseTotal = intervalPhase === 'work' ? workDuration : restDuration;
  const timerProgress =
    timerMode === 'interval' && activePhaseTotal > 0
      ? Math.max(0, Math.min(100, ((activePhaseTotal - intervalRemaining) / activePhaseTotal) * 100))
      : 0;

  const isRestPhase = timerMode === 'interval' && intervalPhase === 'rest';
  const timerColor = isRestPhase ? COLORS.rest : COLORS.accent;
  const profileInitial = (profile || 'A').trim().charAt(0).toUpperCase();

  const playTabSound = () => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    try {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
      osc.onended = () => {
        ctx.close().catch(() => {});
      };
    } catch (_e) {
      // Ignore Web Audio failures on restricted browsers
    }
  };

  const navigateTo = (nextTab: Tab) => {
    playTabSound();
    setSelected(null);
    setTab(nextTab);
  };

  const login = () => {
    if (!name.trim()) {
      Alert.alert('Escribe un nombre', 'Puedes usar un apodo. No necesitamos tu correo ni contraseña.');
      return;
    }
    playTabSound();
    setProfile(name.trim().slice(0, 24));
    setLogged(true);
  };

  const logout = () => {
    const finish = () => {
      setLogged(false);
      setRunning(false);
      setSelected(null);
      setTab('home');
      setName('');
      Speech.stop();
    };
    if (Platform.OS === 'web') {
      if (
        typeof window !== 'undefined' &&
        window.confirm('¿Quieres cerrar sesión? Tu progreso y favoritos se conservarán en este dispositivo.')
      ) {
        finish();
      }
      return;
    }
    Alert.alert(
      'Cerrar sesión',
      '¿Quieres salir de este perfil? Tu progreso y favoritos se conservarán.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar sesión', style: 'destructive', onPress: finish },
      ],
    );
  };

  const complete = () => {
    setSessions((v) => [new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }), ...v]);
    setRunning(false);
    setSeconds(0);
    setIntervalPhase('work');
    setIntervalRemaining(workDuration);
    setRounds(0);
    setTab('progress');
    Alert.alert('¡Entrenamiento guardado!', 'Tu sesión se añadió al historial de este dispositivo.');
  };

  const toggleFav = (id: string) =>
    setFavorites((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));

  const addToRoutine = (id: string) => {
    setRoutine((v) => (v.includes(id) ? v : [...v, id]));
    Alert.alert('Rutina actualizada', 'Ejercicio añadido a Mi rutina.');
  };

  const applyVideoInput = () => {
    const rawVideo = videoInput.trim();
    const match = rawVideo.match(
      /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
    );
    const id = match?.[1] || (/^[A-Za-z0-9_-]{11}$/.test(rawVideo) ? rawVideo : '');
    if (!id) {
      Alert.alert(
        'Enlace no válido',
        'Pega un enlace normal de YouTube, un enlace corto o un ID de vídeo de 11 caracteres.',
      );
      return;
    }
    setVideoId(id);
    setVideoInput('');
  };

  const applyPreset = (work: number, rest: number) => {
    setRunning(false);
    setTimerMode('interval');
    setWorkDuration(work);
    setRestDuration(rest);
    setIntervalRemaining(work);
    setIntervalPhase('work');
    setRounds(0);
    playTabSound();
  };

  const openApkDownload = () =>
    Linking.openURL(APK_DOWNLOAD_URL).catch(() =>
      Alert.alert('No se pudo abrir la descarga', 'Inténtalo de nuevo desde el navegador.'),
    );

  const renderMoveCard = (m: Move) => {
    const isFav = favorites.includes(m.id);
    const hasDemo = !!exerciseVideoFor(m);
    return (
      <View key={m.id} style={s.card}>
        <Pressable
          onPress={() => {
            playTabSound();
            setSelected(m);
          }}
          style={({ pressed }) => [pressed && s.pressedSoft]}
        >
          <MovementArt move={m} />
          <View style={s.cardBody}>
            <View style={s.cardMetaRow}>
              <Text style={s.cardKicker}>
                {m.category.toUpperCase()} · {m.focus.toUpperCase()}
              </Text>
              {hasDemo && (
                <View style={s.videoPill}>
                  <Text style={s.videoPillText}>▶ VIDEO</Text>
                </View>
              )}
            </View>
            <View style={s.cardActionsRow}>
              <Pressable
                onPress={() => {
                  playTabSound();
                  setSelected(m);
                }}
                style={({ pressed }) => [
                  s.cardPrimaryBtn,
                  pressed && s.pressedBtn,
                ]}
              >
                <Text style={s.cardPrimaryBtnText}>
                  {m.level === 'Avanzado' ? 'VER GUÍA TÉCNICA  ›' : hasDemo ? '▶ VIDEO Y DETALLES' : 'VER EJERCICIO  ›'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  playTabSound();
                  toggleFav(m.id);
                }}
                accessibilityLabel={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                style={({ pressed }) => [s.favBtn, isFav && s.favBtnOn, pressed && s.pressedSoft]}
              >
                <Text style={[s.favBtnText, isFav && s.favBtnTextOn]}>{isFav ? '★' : '☆'}</Text>
              </Pressable>
            </View>
            {m.level === 'Avanzado' && (
              <Text style={s.cautionInline}>
                Requiere supervisión cualificada; sin tutorial para práctica autónoma.
              </Text>
            )}
          </View>
        </Pressable>
      </View>
    );
  };

  const exerciseVideo = selected ? exerciseVideoFor(selected) : null;
  const webShellStyle =
    Platform.OS === 'web'
      ? ({
          width: '100%',
          height: '100dvh',
          maxWidth: 1440,
          alignSelf: 'center',
          overflow: 'hidden',
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: COLORS.border,
          boxShadow: '0 0 80px rgba(0, 0, 0, 0.8)',
        } as any)
      : undefined;

  if (!loaded) {
    return (
      <SafeAreaView style={s.loadingScreen}>
        <StatusBar style="light" />
        <Image source={APP_ICON} style={s.loadingLogo} resizeMode="contain" />
        <Text style={s.brand}>
          KTBFX<Text style={s.accentDot}>.</Text>
        </Text>
        <Text style={s.muted}>Preparando tu sesión...</Text>
      </SafeAreaView>
    );
  }

  if (!logged) {
    return (
      <SafeAreaView style={[s.safe, webShellStyle]}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={s.loginScroll} keyboardShouldPersistTaps="handled">
          <View style={s.loginBanner}>
            <Image source={HERO_IMG} style={s.fullBgImage} resizeMode="cover" />
            <View style={s.loginBannerShade} />
            <View style={s.loginBrandRow}>
              <Image source={APP_ICON} style={s.loginIcon} resizeMode="contain" />
              <View>
                <Text style={s.brand}>
                  KTBFX<Text style={s.accentDot}>.</Text>
                </Text>
                <Text style={s.tagline}>KETTLEBELL TRAINING EXPERIENCE</Text>
              </View>
            </View>
            <View style={s.loginHeroText}>
              <View style={s.versionChip}>
                <Text style={s.versionChipText}>EDICIÓN 3.0 · {moves.length} MOVIMIENTOS</Text>
              </View>
              <Text style={s.loginHero}>ENTRENA CON TÉCNICA.</Text>
              <Text style={s.loginSubtitle}>
                Biblioteca guiada, temporizador por intervalos y música integrada en un solo lugar.
              </Text>
            </View>
          </View>

          <View style={s.loginFormCard}>
            <Text style={s.kicker}>ACCESO LOCAL INSTANTÁNEO</Text>
            <Text style={s.body}>
              Crea un perfil con tu apodo. Sin correo, sin contraseña y sin cuentas en línea.
            </Text>
            <Text style={s.label}>¿CÓMO TE LLAMAMOS?</Text>
            <TextInput
              style={s.input}
              placeholder="Ej. Alex, Coach, Atleta..."
              placeholderTextColor={COLORS.textMuted}
              value={name}
              onChangeText={setName}
              maxLength={24}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={login}
            />
            <Pressable
              style={({ pressed }) => [s.primaryBtn, pressed && s.pressedBtn]}
              onPress={login}
            >
              <Text style={s.primaryBtnText}>EMPEZAR A ENTRENAR  →</Text>
            </Pressable>
          </View>

          <View style={s.warningCard}>
            <Text style={s.warningTitle}>AVISO DE PRIVACIDAD</Text>
            <Text style={s.warningBody}>
              Tus rutinas, favoritos e historial se guardan únicamente en este dispositivo. No
              escribas datos personales sensibles.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const playerVisible = tab === 'music';

  return (
    <SafeAreaView style={[s.safe, webShellStyle]}>
      <StatusBar style="light" />

      {/* Top Brand Header */}
      <View style={s.header}>
        <View style={s.headerBrandGroup}>
          <Image source={APP_ICON} style={s.headerLogo} resizeMode="contain" />
          <View>
            <View style={s.brandRow}>
              <Text style={s.brand}>
                KTBFX<Text style={s.accentDot}>.</Text>
              </Text>
              <View style={s.headerVersionPill}>
                <Text style={s.headerVersionText}>3.0</Text>
              </View>
            </View>
            <Text style={s.tagline}>KETTLEBELL TRAINING</Text>
          </View>
        </View>
        <Pressable
          onPress={() => navigateTo('profile')}
          style={({ pressed }) => [s.userPill, pressed && s.pressedSoft]}
        >
          <View style={s.userAvatar}>
            <Text style={s.userAvatarText}>{profileInitial}</Text>
          </View>
          <Text style={s.userPillName} numberOfLines={1}>
            {profile || 'ATLETA'}
          </Text>
        </Pressable>
      </View>

      {/* Persistent Integrated YouTube Player (Web — visible only on Música, active across tabs) */}
      {Platform.OS === 'web' && (
        <View
          style={[
            s.playerDock,
            !playerVisible && s.playerHidden,
          ]}
        >
          <View style={s.playerTopRow}>
            <View style={s.playerLiveBadge}>
              <View style={s.playerDot} />
              <Text style={s.playerBadgeText}>♫ REPRODUCTOR · KTBFX</Text>
            </View>
          </View>
          <View style={[s.playerFrameWrap, { height: 210 }]}>
            {React.createElement('iframe' as any, {
              key: videoId,
              title: 'Reproductor de vídeo KTBFX',
              src: `https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0`,
              width: '100%',
              height: '100%',
              style: { width: '100%', height: '100%', border: 0 },
              allow:
                'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
              allowFullScreen: true,
              referrerPolicy: 'strict-origin-when-cross-origin',
            })}
          </View>
          <View style={s.playerInputRow}>
            <TextInput
              value={videoInput}
              onChangeText={setVideoInput}
              placeholder="Pega enlace de YouTube o ID (11 caract.)"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              style={[s.input, s.playerInput]}
              onSubmitEditing={applyVideoInput}
            />
            <Pressable
              style={({ pressed }) => [s.playerApplyBtn, pressed && s.pressedBtn]}
              onPress={applyVideoInput}
            >
              <Text style={s.playerApplyText}>▶</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Main Layout */}
      <View
        style={[
          s.mainLayout,
          { flexDirection: isPhoneLayout ? 'column' : 'row', flex: 1, minHeight: 0, width: '100%' },
        ]}
      >
        <ScrollView
          ref={scrollRef}
          style={[s.mainScroll, { width: '100%', flex: 1, minHeight: 0 }]}
          contentContainerStyle={[
            s.content,
            { paddingBottom: isPhoneLayout ? 18 : 36, paddingHorizontal: isWideLayout ? 28 : 16 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {selected ? (
            <>
              <Pressable
                onPress={() => {
                  playTabSound();
                  setSelected(null);
                }}
                style={({ pressed }) => [s.backBtn, pressed && s.pressedSoft]}
              >
                <Text style={s.backBtnText}>‹  Volver a la biblioteca</Text>
              </Pressable>

              <View style={s.detailVideoBox}>
                <Text style={s.sectionFirst}>DEMOSTRACIÓN VISUAL</Text>
                <View style={s.detailVideoFrame}>
                  {Platform.OS === 'web' && exerciseVideo ? (
                    React.createElement('iframe' as any, {
                      key: 'exercise-' + selected.id + '-' + exerciseVideo.id,
                      title: exerciseVideo.title,
                      src: `https://www.youtube.com/embed/${exerciseVideo.id}?playsinline=1&rel=0`,
                      width: '100%',
                      height: '100%',
                      style: { width: '100%', height: '205px', border: 0 },
                      allow:
                        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
                      allowFullScreen: true,
                      referrerPolicy: 'strict-origin-when-cross-origin',
                    })
                  ) : (
                    <View style={s.videoPlaceholder}>
                      <Text style={s.videoPlaceholderIcon}>
                        {selected.level === 'Avanzado' ? '⚠' : '▶'}
                      </Text>
                      <Text style={s.videoPlaceholderText}>
                        {exerciseVideo
                          ? 'Abre KTBFX desde el navegador para reproducir esta demostración.'
                          : selected.level === 'Avanzado'
                          ? 'Movimiento avanzado: aprende este patrón con supervisión presencial.'
                          : 'Todavía no hay una demostración validada para este ejercicio.'}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={s.caption}>
                  {exerciseVideo
                    ? `${exerciseVideo.title} · ${exerciseVideo.note}`
                    : selected.level === 'Avanzado'
                    ? 'Por seguridad, prioriza la práctica sin carga y acompañada por un profesional.'
                    : 'No se asignan videos genéricos para evitar mostrar una técnica incorrecta.'}
                </Text>
              </View>

              <MovementArt move={selected} large />

              <Text style={s.detailLead}>{selected.description}</Text>

              <View style={s.detailActionRow}>
                <Pressable
                  style={({ pressed }) => [s.primaryBtnFlex, pressed && s.pressedBtn]}
                  onPress={() => {
                    playTabSound();
                    addToRoutine(selected.id);
                  }}
                >
                  <Text style={s.primaryBtnText}>＋ A MI RUTINA</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    s.secondaryBtnFlex,
                    favorites.includes(selected.id) && s.secondaryBtnActive,
                    pressed && s.pressedSoft,
                  ]}
                  onPress={() => {
                    playTabSound();
                    toggleFav(selected.id);
                  }}
                >
                  <Text
                    style={[
                      s.secondaryBtnText,
                      favorites.includes(selected.id) && { color: COLORS.accent },
                    ]}
                  >
                    {favorites.includes(selected.id) ? '★ FAVORITO' : '☆ FAVORITO'}
                  </Text>
                </Pressable>
              </View>

              <Text style={s.section}>KETTLEBELL Y CARGA</Text>
              <View style={s.infoPanel}>
                <Text style={s.body}>{selected.loadGuide}</Text>
              </View>

              <Text style={s.section}>PASOS DE EJECUCIÓN</Text>
              {selected.level === 'Avanzado' ? (
                <View style={s.warningCard}>
                  <Text style={s.warningTitle}>TÉCNICA AVANZADA</Text>
                  <Text style={s.warningBody}>{selected.safety}</Text>
                </View>
              ) : (
                selected.steps.map((stepText, idx) => (
                  <View key={idx} style={s.stepRow}>
                    <View style={s.stepNumBox}>
                      <Text style={s.stepNumText}>{String(idx + 1).padStart(2, '0')}</Text>
                    </View>
                    <Text style={s.stepText}>{stepText}</Text>
                  </View>
                ))
              )}

              <View style={s.warningCard}>
                <Text style={s.warningTitle}>RECORDATORIO DE SEGURIDAD</Text>
                <Text style={s.warningBody}>{selected.safety}</Text>
              </View>
            </>
          ) : tab === 'home' ? (
            <>
              {/* Hero Card with Studio Kettlebell Photography */}
              <View style={s.heroCard}>
                <Image source={HERO_IMG} style={s.fullBgImage} resizeMode="cover" />
                <View style={s.heroScrim} />
                <View style={s.heroContent}>
                  <View style={s.versionChip}>
                    <Text style={s.versionChipText}>KTBFX 3.0 · SISTEMA DE ENTRENAMIENTO</Text>
                  </View>
                  <Text style={s.heroTitle}>ENTRENA.{'\n'}DOMINA.{'\n'}EVOLUCIONA.</Text>
                  <Text style={s.heroSubtitle}>
                    Guías paso a paso, intervalos inteligentes y control de progreso con técnica.
                  </Text>
                  <View style={s.heroBtnRow}>
                    <Pressable
                      style={({ pressed }) => [s.primaryBtnFlex, pressed && s.pressedBtn]}
                      onPress={() => navigateTo('library')}
                    >
                      <Text style={s.primaryBtnText}>BIBLIOTECA  ↗</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [s.heroGhostBtn, pressed && s.pressedSoft]}
                      onPress={() => navigateTo('routine')}
                    >
                      <Text style={s.heroGhostBtnText}>MI RUTINA</Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              {/* Key Metrics Row */}
              <View style={s.statsRow}>
                <View style={s.statTile}>
                  <Text style={s.statValue}>{moves.length}</Text>
                  <Text style={s.statLabel}>MOVIMIENTOS</Text>
                </View>
                <View style={s.statTile}>
                  <Text style={s.statValue}>{categories.length - 1}</Text>
                  <Text style={s.statLabel}>CATEGORÍAS</Text>
                </View>
                <View style={s.statTile}>
                  <Text style={[s.statValue, { color: COLORS.accent }]}>{sessions.length}</Text>
                  <Text style={s.statLabel}>SESIONES</Text>
                </View>
              </View>

              {/* Quick Category Shortcuts */}
              <Text style={s.section}>EMPIEZA POR AQUÍ</Text>
              <View style={s.quickGrid}>
                {QUICK_CATEGORIES.map((item) => {
                  const count = moves.filter((m) => m.category === item.category).length;
                  return (
                    <Pressable
                      key={item.category}
                      onPress={() => {
                        playTabSound();
                        setCategory(item.category);
                        setLevelFilter('Todos');
                        setTab('library');
                      }}
                      style={({ pressed }) => [s.quickCard, pressed && s.pressedSoft]}
                    >
                      <View style={s.quickTop}>
                        <View style={s.quickIconBox}>
                          <Text style={s.quickIcon}>{item.icon}</Text>
                        </View>
                        <Text style={s.quickCount}>{count}</Text>
                      </View>
                      <Text style={s.quickTitle}>{item.title}</Text>
                      <Text style={s.quickSub}>{item.subtitle}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Safety Notice */}
              <View style={s.warningCard}>
                <Text style={s.warningTitle}>ENTRENAMIENTO SEGURO</Text>
                <Text style={s.warningBody}>
                  Calienta antes de entrenar, usa cargas ligeras o practica sin peso y detente si
                  aparece dolor, mareo o agotamiento.
                </Text>
              </View>

              {/* Featured Movements */}
              <View style={s.sectionHeaderRow}>
                <Text style={s.sectionInline}>MOVIMIENTOS DESTACADOS</Text>
                <Pressable onPress={() => navigateTo('library')}>
                  <Text style={s.sectionLink}>Ver todos  ›</Text>
                </Pressable>
              </View>
              {moves.slice(0, 4).map(renderMoveCard)}

              <Pressable
                style={({ pressed }) => [s.outlineBtn, pressed && s.pressedSoft]}
                onPress={() => navigateTo('library')}
              >
                <Text style={s.outlineBtnText}>EXPLORAR LOS {moves.length} MOVIMIENTOS</Text>
              </Pressable>

              {/* Clean APK Download Banner */}
              <Pressable
                style={({ pressed }) => [s.apkCard, pressed && s.pressedSoft]}
                onPress={openApkDownload}
              >
                <View style={s.apkTextCol}>
                  <Text style={s.kicker}>ANDROID · INSTALADOR DIRECTO</Text>
                  <Text style={s.apkTitle}>Descargar APK de KTBFX</Text>
                  <Text style={s.caption}>Versión publicada en GitHub Releases.</Text>
                </View>
                <View style={s.apkArrowBox}>
                  <Text style={s.apkArrow}>↧</Text>
                </View>
              </Pressable>
            </>
          ) : tab === 'library' ? (
            <>
              <View style={s.pageBanner}>
                <Image source={RACK_IMG} style={s.fullBgImage} resizeMode="cover" />
                <View style={s.pageBannerScrim} />
                <View style={s.pageBannerBody}>
                  <Text style={s.kicker}>KTBFX / BIBLIOTECA</Text>
                  <Text style={s.pageTitle}>MOVIMIENTOS</Text>
                  <Text style={s.caption}>
                    {filtered.length} de {moves.length} ejercicios disponibles
                  </Text>
                </View>
              </View>

              <View style={s.searchWrap}>
                <Text style={s.searchIcon}>⌕</Text>
                <TextInput
                  style={s.searchInput}
                  placeholder="Buscar ejercicio, categoría o músculo..."
                  placeholderTextColor={COLORS.textMuted}
                  value={query}
                  onChangeText={setQuery}
                />
                {!!query && (
                  <Pressable onPress={() => setQuery('')} style={s.searchClear}>
                    <Text style={s.searchClearText}>×</Text>
                  </Pressable>
                )}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.chipsRow}
              >
                {categories.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => {
                      playTabSound();
                      setCategory(c);
                    }}
                    style={[s.chip, category === c && s.chipOn]}
                  >
                    <Text style={[s.chipText, category === c && s.chipTextOn]}>{c}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.levelChipsRow}
              >
                {LEVEL_FILTERS.map((lvl) => (
                  <Pressable
                    key={lvl}
                    onPress={() => {
                      playTabSound();
                      setLevelFilter(lvl);
                    }}
                    style={[s.levelChip, levelFilter === lvl && s.levelChipOn]}
                  >
                    <Text style={[s.levelChipText, levelFilter === lvl && s.levelChipTextOn]}>
                      {lvl}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              {filtered.length === 0 ? (
                <View style={s.emptyBox}>
                  <Text style={s.emptyIcon}>◎</Text>
                  <Text style={s.emptyTitle}>Sin resultados</Text>
                  <Text style={s.muted}>Prueba con otra palabra clave o cambia los filtros.</Text>
                  <Pressable
                    style={s.outlineBtn}
                    onPress={() => {
                      setQuery('');
                      setCategory('Todos');
                      setLevelFilter('Todos');
                    }}
                  >
                    <Text style={s.outlineBtnText}>LIMPIAR FILTROS</Text>
                  </Pressable>
                </View>
              ) : (
                filtered.map(renderMoveCard)
              )}
            </>
          ) : tab === 'photos' ? (
            <>
              <Text style={s.kicker}>KTBFX / GALERÍA</Text>
              <Text style={s.pageTitle}>FOTOS DE KETTLEBELL</Text>
              <Text style={s.body}>
                Fotografías de referencia con licencia abierta. Toca cualquier tarjeta para ver su
                fuente original, autor y licencia.
              </Text>
              <View style={s.galleryGrid}>
                {galleryPhotos.map((photo, i) => (
                  <Pressable
                    key={i}
                    style={({ pressed }) => [s.galleryCard, pressed && s.pressedSoft]}
                    onPress={() =>
                      Linking.openURL(photo.source).catch(() =>
                        Alert.alert('No se pudo abrir la fuente', 'Comprueba tu conexión e inténtalo de nuevo.'),
                      )
                    }
                  >
                    <Image source={{ uri: photo.uri }} style={s.galleryPhoto} resizeMode="cover" />
                    <View style={s.galleryCaption}>
                      <Text style={s.galleryTitle} numberOfLines={2}>
                        {photo.title}
                      </Text>
                      <Text style={s.gallerySub} numberOfLines={1}>
                        {photo.caption}
                      </Text>
                      <Text style={s.galleryCredit} numberOfLines={1}>
                        {photo.credit}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
              <Text style={s.footnote}>
                Fuentes: Wikimedia Commons. Se conservan créditos y enlaces a cada licencia
                Creative Commons. Requiere conexión a internet.
              </Text>
            </>
          ) : tab === 'routine' ? (
            <>
              <View style={s.sectionHeaderRow}>
                <View>
                  <Text style={s.kicker}>KTBFX / ENTRENAMIENTO</Text>
                  <Text style={s.pageTitle}>MI RUTINA</Text>
                </View>
                <View style={s.countBadge}>
                  <Text style={s.countBadgeText}>{routine.length}</Text>
                </View>
              </View>

              {/* Smart Timer Console */}
              <View
                style={[
                  s.timerCard,
                  timerMode === 'interval' &&
                    (isRestPhase ? s.timerCardRest : s.timerCardWork),
                ]}
              >
                <View style={s.modeSwitch}>
                  <Pressable
                    style={[s.modeTab, timerMode === 'interval' && s.modeTabOn]}
                    onPress={() => {
                      playTabSound();
                      setRunning(false);
                      setTimerMode('interval');
                      setIntervalPhase('work');
                      setIntervalRemaining(workDuration);
                      setRounds(0);
                    }}
                  >
                    <Text style={[s.modeTabText, timerMode === 'interval' && s.modeTabTextOn]}>
                      INTERVALOS
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[s.modeTab, timerMode === 'stopwatch' && s.modeTabOn]}
                    onPress={() => {
                      playTabSound();
                      setRunning(false);
                      setTimerMode('stopwatch');
                      setSeconds(0);
                    }}
                  >
                    <Text style={[s.modeTabText, timerMode === 'stopwatch' && s.modeTabTextOn]}>
                      CRONÓMETRO
                    </Text>
                  </Pressable>
                </View>

                <Text style={[s.timerPhaseLabel, { color: timerColor }]}>
                  {timerMode === 'stopwatch'
                    ? 'TIEMPO TOTAL DE SESIÓN'
                    : isRestPhase
                    ? `RONDA ${rounds + 1} · DESCANSO`
                    : `RONDA ${rounds + 1} · ACTIVIDAD`}
                </Text>

                <Text style={[s.timerDisplay, { color: running ? timerColor : COLORS.text }]}>
                  {fmt(timerMode === 'stopwatch' ? seconds : intervalRemaining)}
                </Text>

                {timerMode === 'interval' && (
                  <View style={s.timerTrack}>
                    <View
                      style={[
                        s.timerFill,
                        { width: `${timerProgress}%`, backgroundColor: timerColor },
                      ]}
                    />
                  </View>
                )}

                <View style={s.timerBtnRow}>
                  <Pressable
                    style={({ pressed }) => [
                      s.timerPrimaryBtn,
                      { backgroundColor: isRestPhase ? COLORS.rest : COLORS.accent },
                      pressed && s.pressedBtn,
                    ]}
                    onPress={() => {
                      playTabSound();
                      setRunning((v) => !v);
                    }}
                  >
                    <Text style={s.timerPrimaryBtnText}>
                      {running ? '❚❚  PAUSAR' : '▶  INICIAR'}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [s.timerSecondaryBtn, pressed && s.pressedSoft]}
                    onPress={() => {
                      playTabSound();
                      setRunning(false);
                      setSeconds(0);
                      setIntervalPhase('work');
                      setIntervalRemaining(workDuration);
                      setRounds(0);
                      Speech.stop();
                    }}
                  >
                    <Text style={s.timerSecondaryBtnText}>↺</Text>
                  </Pressable>
                </View>

                {timerMode === 'interval' && (
                  <>
                    <Pressable
                      style={({ pressed }) => [s.skipBtn, pressed && s.pressedSoft]}
                      onPress={() => {
                        playTabSound();
                        if (intervalPhase === 'work') {
                          setIntervalPhase('rest');
                          setIntervalRemaining(restDuration);
                          if (soundEnabled) Speech.speak('Descanso', { language: 'es-ES' });
                        } else {
                          setIntervalPhase('work');
                          setIntervalRemaining(workDuration);
                          setRounds((v) => v + 1);
                          if (soundEnabled) Speech.speak('Comienza', { language: 'es-ES' });
                        }
                      }}
                    >
                      <Text style={s.skipBtnText}>
                        Saltar a {intervalPhase === 'work' ? 'descanso' : 'actividad'}  ↗
                      </Text>
                    </Pressable>

                    <Text style={s.timerSubLabel}>PRESETS RÁPIDOS</Text>
                    <View style={s.presetRow}>
                      {TIMER_PRESETS.map((preset) => {
                        const active =
                          workDuration === preset.work && restDuration === preset.rest;
                        return (
                          <Pressable
                            key={preset.label}
                            style={[s.presetChip, active && s.presetChipOn]}
                            onPress={() => applyPreset(preset.work, preset.rest)}
                          >
                            <Text style={[s.presetChipText, active && s.presetChipTextOn]}>
                              {preset.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <View style={s.adjustGrid}>
                      <View style={s.adjustTile}>
                        <Text style={s.adjustTitle}>ACTIVIDAD</Text>
                        <Text style={s.adjustValue}>{workDuration}s</Text>
                        <View style={s.adjustControls}>
                          <Pressable
                            style={s.adjustBtn}
                            onPress={() => {
                              setWorkDuration((v) => {
                                const next = Math.max(10, v - 5);
                                if (intervalPhase === 'work' && !running) setIntervalRemaining(next);
                                return next;
                              });
                            }}
                          >
                            <Text style={s.adjustBtnText}>−5</Text>
                          </Pressable>
                          <Pressable
                            style={s.adjustBtn}
                            onPress={() => {
                              setWorkDuration((v) => {
                                const next = Math.min(180, v + 5);
                                if (intervalPhase === 'work' && !running) setIntervalRemaining(next);
                                return next;
                              });
                            }}
                          >
                            <Text style={s.adjustBtnText}>+5</Text>
                          </Pressable>
                        </View>
                      </View>
                      <View style={s.adjustTile}>
                        <Text style={s.adjustTitle}>DESCANSO</Text>
                        <Text style={[s.adjustValue, { color: COLORS.rest }]}>{restDuration}s</Text>
                        <View style={s.adjustControls}>
                          <Pressable
                            style={s.adjustBtn}
                            onPress={() => {
                              setRestDuration((v) => {
                                const next = Math.max(10, v - 5);
                                if (intervalPhase === 'rest' && !running) setIntervalRemaining(next);
                                return next;
                              });
                            }}
                          >
                            <Text style={s.adjustBtnText}>−5</Text>
                          </Pressable>
                          <Pressable
                            style={s.adjustBtn}
                            onPress={() => {
                              setRestDuration((v) => {
                                const next = Math.min(180, v + 5);
                                if (intervalPhase === 'rest' && !running) setIntervalRemaining(next);
                                return next;
                              });
                            }}
                          >
                            <Text style={s.adjustBtnText}>+5</Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </>
                )}

                <Pressable
                  style={({ pressed }) => [s.voiceToggle, pressed && s.pressedSoft]}
                  onPress={() => {
                    setSoundEnabled((v) => {
                      const next = !v;
                      if (next) Speech.speak('Alertas de voz activadas', { language: 'es-ES' });
                      else Speech.stop();
                      return next;
                    });
                  }}
                >
                  <Text style={s.voiceToggleText}>
                    {soundEnabled ? '🔊  Alertas de voz activadas' : '🔇  Alertas de voz silenciadas'}
                  </Text>
                </Pressable>
              </View>

              {/* Routine Exercises List */}
              <View style={s.sectionHeaderRow}>
                <Text style={s.sectionInline}>EJERCICIOS SELECCIONADOS</Text>
                <Pressable onPress={() => navigateTo('library')}>
                  <Text style={s.sectionLink}>+ Añadir</Text>
                </Pressable>
              </View>

              {routine.length === 0 ? (
                <View style={s.emptyBox}>
                  <Text style={s.emptyIcon}>＋</Text>
                  <Text style={s.emptyTitle}>Tu rutina está vacía</Text>
                  <Text style={s.muted}>Añade ejercicios desde la biblioteca.</Text>
                </View>
              ) : (
                routine.map((id, i) => {
                  const m = moves.find((x) => x.id === id);
                  if (!m) return null;
                  return (
                    <View key={id + i} style={s.routineRow}>
                      <Pressable
                        onPress={() => {
                          playTabSound();
                          setSelected(m);
                        }}
                        style={s.routineMain}
                      >
                        <MovementArt move={m} compact />
                        <View style={{ flex: 1 }}>
                          <Text style={s.routineTitle} numberOfLines={1}>
                            {m.name}
                          </Text>
                          <Text style={s.caption} numberOfLines={1}>
                            {m.level} · {m.focus}
                          </Text>
                        </View>
                      </Pressable>
                      <Pressable
                        onPress={() => setRoutine((v) => v.filter((_, j) => j !== i))}
                        style={s.removeBtn}
                      >
                        <Text style={s.removeBtnText}>Quitar</Text>
                      </Pressable>
                    </View>
                  );
                })
              )}

              <Pressable
                style={({ pressed }) => [s.primaryBtn, pressed && s.pressedBtn]}
                onPress={complete}
              >
                <Text style={s.primaryBtnText}>FINALIZAR Y GUARDAR SESIÓN</Text>
              </Pressable>
              <Text style={s.footnote}>
                Las alertas de voz requieren que el volumen multimedia del dispositivo esté activo.
              </Text>
            </>
          ) : tab === 'music' ? (
            <>
              <View style={s.musicHeroCard}>
                <Image source={MUSIC_IMG} style={s.fullBgImage} resizeMode="cover" />
                <View style={s.musicHeroScrim} />
                <View style={s.musicHeroBody}>
                  <Text style={s.kicker}>KTBFX / SOUND SYSTEM</Text>
                  <Text style={s.pageTitle}>MÚSICA PARA ENTRENAR</Text>
                  <Text style={s.body}>
                    Tu reproductor superior sigue sonando mientras cambias entre pestañas.
                  </Text>
                </View>
              </View>

              <View style={s.infoPanel}>
                <View style={s.playerLiveBadge}>
                  <View style={s.playerDot} />
                  <Text style={s.playerBadgeText}>REPRODUCTOR PERSISTENTE · TABATA 20/10</Text>
                </View>
                <Text style={[s.cardTitle, { marginTop: 10 }]}>Controla tu ritmo de sesión</Text>
                <Text style={s.body}>
                  Pega cualquier enlace o ID de YouTube en el reproductor superior. Para detener el
                  audio, pausa el vídeo directamente.
                </Text>
                <Pressable
                  style={({ pressed }) => [s.primaryBtn, pressed && s.pressedBtn]}
                  onPress={() => {
                    applyPreset(20, 10);
                    setTab('routine');
                  }}
                >
                  <Text style={s.primaryBtnText}>ACTIVAR TEMPORIZADOR TABATA 20/10  →</Text>
                </Pressable>
              </View>

              <Text style={s.footnote}>
                El reproductor pertenece a YouTube y requiere conexión a internet. La inserción
                depende de la configuración de cada vídeo.
              </Text>
            </>
          ) : tab === 'progress' ? (
            <>
              <Text style={s.kicker}>KTBFX / HISTORIAL</Text>
              <Text style={s.pageTitle}>MI AVANCE</Text>

              <View style={s.progressHero}>
                <View style={s.progressHeroTop}>
                  <View>
                    <Text style={s.statLabel}>SESIONES COMPLETADAS</Text>
                    <Text style={s.progressHeroNum}>{sessions.length}</Text>
                  </View>
                  <View style={s.currentTierIconBox}>
                    <Text style={s.currentTierIcon}>
                      {currentAchievement ? currentAchievement.icon : '🔒'}
                    </Text>
                  </View>
                </View>
                <Text style={s.cardTitle}>
                  {currentAchievement ? `Nivel ${currentAchievement.name}` : 'Sin nivel todavía'}
                </Text>
                <Text style={s.caption}>
                  {currentAchievement
                    ? '¡Sigue sumando sesiones para desbloquear el siguiente rango!'
                    : 'Completa tu primera sesión en Rutina para desbloquear tu primera insignia.'}
                </Text>
                {nextAchievement ? (
                  <View style={s.progressBarWrap}>
                    <View style={s.progressBarLabels}>
                      <Text style={s.progressBarText}>
                        PRÓXIMO: {nextAchievement.name.toUpperCase()}
                      </Text>
                      <Text style={[s.progressBarText, { color: COLORS.accent }]}>
                        {sessions.length}/{nextAchievement.sessions}
                      </Text>
                    </View>
                    <View style={s.progressTrack}>
                      <View style={[s.progressFill, { width: `${achievementProgress}%` }]} />
                    </View>
                  </View>
                ) : (
                  <Text style={[s.caption, { color: COLORS.accent, marginTop: 12 }]}>
                    ¡Nivel máximo alcanzado! Excelente constancia.
                  </Text>
                )}
              </View>

              <Text style={s.section}>NIVELES DE LOGROS</Text>
              {achievementLevels.map((item) => {
                const unlocked = sessions.length >= item.sessions;
                return (
                  <View
                    key={item.name}
                    style={[s.achievementRow, unlocked && s.achievementRowUnlocked]}
                  >
                    <View style={[s.achIconWrap, unlocked && s.achIconWrapUnlocked]}>
                      <Text style={[s.achievementIcon, !unlocked && s.achievementLocked]}>
                        {unlocked ? item.icon : '🔒'}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.routineTitle}>{item.name}</Text>
                      <Text style={s.caption}>
                        {item.description} · {item.sessions} {item.sessions === 1 ? 'sesión' : 'sesiones'}
                      </Text>
                    </View>
                    <View style={[s.achStatusPill, unlocked && s.achStatusPillOn]}>
                      <Text style={[s.achStatusText, unlocked && s.achStatusTextOn]}>
                        {unlocked ? item.badge : 'BLOQ.'}
                      </Text>
                    </View>
                  </View>
                );
              })}

              <Text style={s.section}>HISTORIAL DE SESIONES</Text>
              {sessions.length === 0 ? (
                <View style={s.emptyBox}>
                  <Text style={s.emptyIcon}>◷</Text>
                  <Text style={s.emptyTitle}>Sin sesiones todavía</Text>
                  <Text style={s.muted}>Finaliza un entrenamiento para registrar tu progreso.</Text>
                </View>
              ) : (
                sessions.map((dateStr, i) => (
                  <View key={i} style={s.historyRow}>
                    <View style={s.historyNumBox}>
                      <Text style={s.historyNumText}>#{sessions.length - i}</Text>
                    </View>
                    <Text style={s.historyDate}>{dateStr}</Text>
                    <Text style={s.historyTag}>COMPLETADA</Text>
                  </View>
                ))
              )}
              <Text style={s.footnote}>
                El progreso y los niveles se guardan de forma local en este dispositivo.
              </Text>
            </>
          ) : (
            <>
              <Text style={s.kicker}>KTBFX / CUENTA LOCAL</Text>
              <Text style={s.pageTitle}>MI PERFIL</Text>

              <View style={s.profileCard}>
                <View style={s.profileAvatarLarge}>
                  <Text style={s.profileAvatarLargeText}>{profileInitial}</Text>
                </View>
                <Text style={s.profileName}>{profile || 'ATLETA'}</Text>
                <Text style={s.caption}>
                  {currentAchievement ? `Rango ${currentAchievement.name}` : 'Atleta en progreso'} · Perfil local
                </Text>
                <View style={s.profileStats}>
                  <View style={s.profileStatItem}>
                    <Text style={s.profileStatNum}>{sessions.length}</Text>
                    <Text style={s.statLabel}>SESIONES</Text>
                  </View>
                  <View style={s.profileStatDivider} />
                  <View style={s.profileStatItem}>
                    <Text style={s.profileStatNum}>{favorites.length}</Text>
                    <Text style={s.statLabel}>FAVORITOS</Text>
                  </View>
                  <View style={s.profileStatDivider} />
                  <View style={s.profileStatItem}>
                    <Text style={s.profileStatNum}>{routine.length}</Text>
                    <Text style={s.statLabel}>EN RUTINA</Text>
                  </View>
                </View>
              </View>

              <Text style={s.section}>MIS FAVORITOS ({favorites.length})</Text>
              {favorites.length === 0 ? (
                <View style={s.emptyBox}>
                  <Text style={s.emptyIcon}>☆</Text>
                  <Text style={s.emptyTitle}>Aún no tienes favoritos</Text>
                  <Text style={s.muted}>Toca la estrella en cualquier ejercicio para guardarlo.</Text>
                </View>
              ) : (
                moves.filter((m) => favorites.includes(m.id)).map(renderMoveCard)
              )}

              <Pressable
                style={({ pressed }) => [s.apkCard, pressed && s.pressedSoft]}
                onPress={openApkDownload}
              >
                <View style={s.apkTextCol}>
                  <Text style={s.kicker}>ANDROID APK</Text>
                  <Text style={s.apkTitle}>Descargar KTBFX</Text>
                  <Text style={s.caption}>Instala la app en tu teléfono Android.</Text>
                </View>
                <View style={s.apkArrowBox}>
                  <Text style={s.apkArrow}>↧</Text>
                </View>
              </Pressable>

              <Pressable
                style={({ pressed }) => [s.logoutBtn, pressed && s.pressedSoft]}
                onPress={logout}
              >
                <Text style={s.logoutBtnText}>CERRAR SESIÓN</Text>
              </Pressable>
              <Text style={s.footnote}>
                Este perfil es solo local: no es una cuenta en línea y tus datos se conservan en el
                dispositivo.
              </Text>
            </>
          )}
        </ScrollView>

        {/* Bottom / Side Navigation */}
        <View
          style={[
            s.nav,
            isPhoneLayout
              ? {
                  width: '100%', height: 68, flexDirection: 'row',
                  borderLeftWidth: 0, borderTopWidth: 1,
                  paddingVertical: 5, paddingHorizontal: 3, gap: 2,
                }
              : {
                  width: isWideLayout ? 112 : 82, height: '100%', flexDirection: 'column',
                  borderLeftWidth: 1, borderTopWidth: 0,
                  paddingVertical: 10, paddingHorizontal: 5, gap: 4,
                },
          ]}
        >
          {NAV_ITEMS.map(([id, label, ico]) => {
            const active = tab === id && !selected;
            return (
              <Pressable
                key={id}
                onPress={() => navigateTo(id)}
                style={[s.navItem, isPhoneLayout ? s.navItemPhone : s.navItemSide, active && s.navItemActive]}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ selected: active }}
              >
                <Text style={[s.navIcon, isPhoneLayout ? s.navIconPhone : s.navIconSide, active && s.navIconActive]}>{ico}</Text>
                <Text style={[s.navText, isPhoneLayout ? s.navTextPhone : s.navTextSide, active && s.navTextActive]} numberOfLines={1}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  loadingScreen: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingLogo: { width: 72, height: 72, borderRadius: 18 },

  // Shared typography & controls
  brand: { color: COLORS.text, fontSize: 22, fontWeight: '900', letterSpacing: 2.5 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  accentDot: { color: COLORS.accent },
  tagline: { color: COLORS.textMuted, fontSize: 9, fontWeight: '700', letterSpacing: 1.5, marginTop: 1 },
  kicker: { color: COLORS.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1.6, marginBottom: 4 },
  pageTitle: { color: COLORS.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.6, lineHeight: 33, marginBottom: 6 },
  body: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 21 },
  muted: { color: COLORS.textMuted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  caption: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  footnote: { color: COLORS.textMuted, fontSize: 11, lineHeight: 17, marginTop: 14, marginBottom: 8 },
  label: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginTop: 16, marginBottom: 6 },
  section: { color: COLORS.text, fontSize: 13, fontWeight: '900', letterSpacing: 1.2, marginTop: 24, marginBottom: 12 },
  sectionFirst: { color: COLORS.text, fontSize: 13, fontWeight: '900', letterSpacing: 1.2, marginTop: 4, marginBottom: 10 },
  sectionInline: { color: COLORS.text, fontSize: 13, fontWeight: '900', letterSpacing: 1.2 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 12 },
  sectionLink: { color: COLORS.accent, fontSize: 12, fontWeight: '800' },

  pressedSoft: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  pressedBtn: { backgroundColor: COLORS.accentPressed, transform: [{ scale: 0.985 }] },

  fullBgImage: { ...ABS_FILL, width: '100%', height: '100%' },

  // Header
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  headerBrandGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerLogo: { width: 40, height: 40, borderRadius: 11, borderWidth: 1, borderColor: COLORS.borderStrong },
  headerVersionPill: {
    backgroundColor: COLORS.accentDim,
    borderColor: COLORS.accentBorder,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  headerVersionText: { color: COLORS.accent, fontSize: 9, fontWeight: '900' },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.pill,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 11,
    maxWidth: 140,
  },
  userAvatar: {
    width: 26,
    height: 26,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: { color: COLORS.accentText, fontSize: 12, fontWeight: '900' },
  userPillName: { color: COLORS.text, fontSize: 11, fontWeight: '800', flexShrink: 1 },

  // Login screen
  loginScroll: { padding: 16, paddingBottom: 40, gap: 16 },
  loginBanner: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    minHeight: 330,
    padding: 20,
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
  },
  loginBannerShade: { ...ABS_FILL, backgroundColor: 'rgba(9, 11, 9, 0.62)' },
  loginBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, zIndex: 2 },
  loginIcon: { width: 48, height: 48, borderRadius: 13, borderWidth: 1, borderColor: COLORS.borderStrong },
  loginHeroText: { zIndex: 2, marginTop: 48 },
  versionChip: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(182, 255, 46, 0.14)',
    borderColor: COLORS.accentBorder,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 12,
  },
  versionChipText: { color: COLORS.accent, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  loginHero: {
    color: COLORS.text,
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 38,
    letterSpacing: -0.9,
    marginBottom: 8,
  },
  loginSubtitle: { color: '#D2DBD0', fontSize: 14, lineHeight: 20 },
  loginFormCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },

  // Buttons & inputs
  input: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: COLORS.text,
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: COLORS.accent,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  primaryBtnFlex: {
    flex: 1,
    backgroundColor: COLORS.accent,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: COLORS.accentText, fontSize: 12, fontWeight: '900', letterSpacing: 0.7 },
  secondaryBtnFlex: {
    flex: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnActive: { backgroundColor: COLORS.accentDim, borderColor: COLORS.accentBorder },
  secondaryBtnText: { color: COLORS.text, fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  outlineBtn: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    marginTop: 12,
  },
  outlineBtnText: { color: COLORS.text, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },

  // Persistent Player Dock
  playerDock: {
    width: '100%',
    backgroundColor: '#0C0F0B',
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 9,
    gap: 7,
  },
  playerHidden: {
    position: 'absolute',
    left: -10000,
    top: 0,
    width: 1,
    height: 1,
    opacity: 0,
  },
  playerTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  playerLiveBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  playerDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.accent },
  playerBadgeText: { color: COLORS.accent, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  playerFrameWrap: {
    width: '100%',
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    backgroundColor: '#151914',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  playerInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  playerInput: { flex: 1, paddingVertical: 9, paddingHorizontal: 12, fontSize: 12 },
  playerApplyBtn: {
    backgroundColor: COLORS.accent,
    width: 42,
    height: 40,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerApplyText: { color: COLORS.accentText, fontSize: 14, fontWeight: '900' },

  // Layout
  mainLayout: { flex: 1, flexDirection: 'row' },
  mainScroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 36 },

  // Home Hero
  heroCard: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    minHeight: 255,
  },
  heroScrim: { ...ABS_FILL, backgroundColor: 'rgba(9, 11, 9, 0.58)' },
  heroContent: { padding: 20, justifyContent: 'flex-end', flex: 1 },
  heroTitle: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: '900',
    lineHeight: 35,
    letterSpacing: -0.9,
    marginBottom: 8,
  },
  heroSubtitle: { color: '#D3DCD0', fontSize: 13, lineHeight: 19, maxWidth: '88%', marginBottom: 16 },
  heroBtnRow: { flexDirection: 'row', gap: 10 },
  heroGhostBtn: {
    flex: 1,
    backgroundColor: 'rgba(19, 23, 18, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(245, 247, 243, 0.28)',
    paddingVertical: 13,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroGhostBtnText: { color: COLORS.text, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },

  // Stats row
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  statTile: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  statValue: { color: COLORS.text, fontSize: 24, fontWeight: '900', fontVariant: ['tabular-nums'] },
  statLabel: { color: COLORS.textMuted, fontSize: 9, fontWeight: '800', letterSpacing: 1.1, marginTop: 3 },

  // Quick grid
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  quickTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  quickIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.accentDim,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickIcon: { color: COLORS.accent, fontSize: 18, fontWeight: '900' },
  quickCount: { color: COLORS.textMuted, fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  quickTitle: { color: COLORS.text, fontSize: 13, fontWeight: '900', letterSpacing: 0.8 },
  quickSub: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },

  // Warning & info panels
  warningCard: {
    backgroundColor: COLORS.warningDim,
    borderWidth: 1,
    borderColor: COLORS.warningBorder,
    borderRadius: RADIUS.md,
    padding: 14,
    marginTop: 16,
  },
  warningTitle: { color: COLORS.warning, fontSize: 10, fontWeight: '900', letterSpacing: 1.4, marginBottom: 4 },
  warningBody: { color: '#E3CFA6', fontSize: 12, lineHeight: 18 },
  infoPanel: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 16,
  },

  // APK card
  apkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    borderRadius: RADIUS.md,
    padding: 16,
    marginTop: 18,
    gap: 12,
  },
  apkTextCol: { flex: 1 },
  apkTitle: { color: COLORS.text, fontSize: 16, fontWeight: '900', marginBottom: 2 },
  apkArrowBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  apkArrow: { color: COLORS.accentText, fontSize: 22, fontWeight: '900' },

  // Movement Art & Cards
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  artPanel: {
    height: 185,
    backgroundColor: COLORS.surfaceElevated,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  artPanelLarge: {
    height: 250,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    marginBottom: 14,
  },
  artPanelCompact: {
    width: 58,
    height: 54,
    borderRadius: RADIUS.xs,
    flexShrink: 0,
  },
  realExercisePhoto: { ...ABS_FILL, width: '100%', height: '100%' },
  photoShade: { ...ABS_FILL, backgroundColor: 'rgba(9, 11, 9, 0.42)' },
  photoShadeLarge: { backgroundColor: 'rgba(9, 11, 9, 0.36)' },
  artTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    zIndex: 2,
  },
  exerciseLogo: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(9,11,9,0.55)',
  },
  artBottomBlock: { padding: 12, paddingTop: 24, backgroundColor: 'rgba(9, 11, 9, 0.56)', zIndex: 2 },
  photoReference: { color: COLORS.accent, fontSize: 9, fontWeight: '900', letterSpacing: 1.3, marginBottom: 2 },
  photoTitle: { color: COLORS.white, fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  photoTitleLarge: { fontSize: 24, lineHeight: 28 },
  photoCredit: { color: 'rgba(255,255,255,0.68)', fontSize: 9, marginTop: 2 },

  levelBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  levelBadgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.9 },

  cardBody: { padding: 13 },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  cardKicker: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 0.9, flex: 1 },
  cardTitle: { color: COLORS.text, fontSize: 17, fontWeight: '900', marginBottom: 4 },
  videoPill: {
    backgroundColor: COLORS.accentDim,
    borderColor: COLORS.accentBorder,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  videoPillText: { color: COLORS.accent, fontSize: 9, fontWeight: '900' },
  cardActionsRow: { flexDirection: 'row', gap: 9, alignItems: 'center' },
  cardPrimaryBtn: {
    flex: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: 'center',
  },
  cardPrimaryBtnText: { color: COLORS.text, fontSize: 11, fontWeight: '900', letterSpacing: 0.7 },
  favBtn: {
    width: 42,
    height: 40,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favBtnOn: { backgroundColor: COLORS.accentDim, borderColor: COLORS.accentBorder },
  favBtnText: { color: COLORS.textSecondary, fontSize: 18 },
  favBtnTextOn: { color: COLORS.accent },
  cautionInline: { color: COLORS.warning, fontSize: 11, lineHeight: 16, marginTop: 8 },

  // Detail View
  backBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 14,
  },
  backBtnText: { color: COLORS.accent, fontSize: 12, fontWeight: '800' },
  detailVideoBox: { marginBottom: 16 },
  detailVideoFrame: {
    width: '100%',
    height: 205,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    marginBottom: 8,
  },
  videoPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 8 },
  videoPlaceholderIcon: { color: COLORS.accent, fontSize: 28, fontWeight: '900' },
  videoPlaceholderText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  detailLead: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22, marginBottom: 14 },
  detailActionRow: { flexDirection: 'row', gap: 10 },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: 13,
    marginBottom: 8,
  },
  stepNumBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.accentDim,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumText: { color: COLORS.accent, fontSize: 11, fontWeight: '900' },
  stepText: { flex: 1, color: COLORS.text, fontSize: 13, lineHeight: 20 },

  // Library Banner & Search
  pageBanner: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    minHeight: 132,
    marginBottom: 14,
    justifyContent: 'flex-end',
  },
  pageBannerScrim: { ...ABS_FILL, backgroundColor: 'rgba(9, 11, 9, 0.62)' },
  pageBannerBody: { padding: 16, zIndex: 2 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchIcon: { color: COLORS.accent, fontSize: 18 },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 14, paddingVertical: 12 },
  searchClear: { padding: 4 },
  searchClearText: { color: COLORS.textMuted, fontSize: 20, fontWeight: '700' },
  chipsRow: { gap: 8, paddingTop: 12, paddingBottom: 6 },
  chip: {
    backgroundColor: COLORS.surface,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  chipOn: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  chipText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '800' },
  chipTextOn: { color: COLORS.accentText },
  levelChipsRow: { gap: 8, paddingTop: 4, paddingBottom: 14 },
  levelChip: {
    backgroundColor: COLORS.bgSoft,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADIUS.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  levelChipOn: { backgroundColor: COLORS.accentDim, borderColor: COLORS.accentBorder },
  levelChipText: { color: COLORS.textMuted, fontSize: 11, fontWeight: '700' },
  levelChipTextOn: { color: COLORS.accent },

  // Gallery
  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginTop: 16 },
  galleryCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  galleryPhoto: { width: '100%', height: 155, backgroundColor: COLORS.surfaceElevated },
  galleryCaption: { padding: 10 },
  galleryTitle: { color: COLORS.text, fontSize: 13, fontWeight: '800', marginBottom: 2 },
  gallerySub: { color: COLORS.textSecondary, fontSize: 11 },
  galleryCredit: { color: COLORS.textMuted, fontSize: 10, marginTop: 4 },

  // Routine & Smart Timer
  countBadge: {
    minWidth: 38,
    height: 38,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.accentDim,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  countBadgeText: { color: COLORS.accent, fontSize: 15, fontWeight: '900' },
  timerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    padding: 18,
    alignItems: 'center',
    marginTop: 6,
  },
  timerCardWork: { borderColor: COLORS.accentBorder },
  timerCardRest: { borderColor: COLORS.restBorder },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 4,
    width: '100%',
    marginBottom: 16,
  },
  modeTab: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.pill, alignItems: 'center' },
  modeTabOn: { backgroundColor: COLORS.surfaceElevated },
  modeTabText: { color: COLORS.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  modeTabTextOn: { color: COLORS.accent },
  timerPhaseLabel: { fontSize: 11, fontWeight: '900', letterSpacing: 1.5, marginBottom: 2 },
  timerDisplay: {
    fontSize: 64,
    fontWeight: '900',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
    marginVertical: 4,
  },
  timerTrack: {
    width: '100%',
    height: 7,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 6,
  },
  timerFill: { height: 7, borderRadius: RADIUS.pill },
  timerBtnRow: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 14 },
  timerPrimaryBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerPrimaryBtnText: { color: COLORS.accentText, fontSize: 13, fontWeight: '900', letterSpacing: 0.9 },
  timerSecondaryBtn: {
    width: 52,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerSecondaryBtnText: { color: COLORS.text, fontSize: 20, fontWeight: '900' },
  skipBtn: {
    width: '100%',
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
  },
  skipBtnText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '800' },
  timerSubLabel: {
    alignSelf: 'flex-start',
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 16,
    marginBottom: 8,
  },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, width: '100%' },
  presetChip: {
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetChipOn: { backgroundColor: COLORS.accentDim, borderColor: COLORS.accentBorder },
  presetChipText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '800' },
  presetChipTextOn: { color: COLORS.accent },
  adjustGrid: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 14 },
  adjustTile: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    alignItems: 'center',
  },
  adjustTitle: { color: COLORS.textMuted, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  adjustValue: { color: COLORS.accent, fontSize: 22, fontWeight: '900', marginVertical: 4, fontVariant: ['tabular-nums'] },
  adjustControls: { flexDirection: 'row', gap: 8, width: '100%' },
  adjustBtn: {
    flex: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.xs,
    paddingVertical: 7,
    alignItems: 'center',
  },
  adjustBtnText: { color: COLORS.text, fontSize: 12, fontWeight: '800' },
  voiceToggle: {
    width: '100%',
    marginTop: 14,
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  voiceToggleText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '800' },

  routineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 9,
    borderRadius: RADIUS.md,
    marginBottom: 9,
  },
  routineMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  routineTitle: { color: COLORS.text, fontSize: 14, fontWeight: '800' },
  removeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  removeBtnText: { color: COLORS.danger, fontSize: 11, fontWeight: '800' },

  // Music
  musicHeroCard: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    minHeight: 165,
    marginBottom: 14,
    justifyContent: 'flex-end',
  },
  musicHeroScrim: { ...ABS_FILL, backgroundColor: 'rgba(9, 11, 9, 0.6)' },
  musicHeroBody: { padding: 18, zIndex: 2 },

  // Progress & Achievements
  progressHero: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    borderRadius: RADIUS.xl,
    padding: 20,
    marginTop: 8,
  },
  progressHeroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  progressHeroNum: { color: COLORS.accent, fontSize: 48, fontWeight: '900', lineHeight: 52, fontVariant: ['tabular-nums'] },
  currentTierIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: COLORS.accentDim,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentTierIcon: { fontSize: 30 },
  progressBarWrap: { marginTop: 14 },
  progressBarLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressBarText: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  progressTrack: { height: 9, backgroundColor: COLORS.bg, borderRadius: RADIUS.pill, overflow: 'hidden' },
  progressFill: { height: 9, backgroundColor: COLORS.accent, borderRadius: RADIUS.pill },

  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  achievementRowUnlocked: { borderColor: COLORS.accentBorder, backgroundColor: '#131910' },
  achIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achIconWrapUnlocked: { backgroundColor: COLORS.accentDim },
  achievementIcon: { fontSize: 22 },
  achievementLocked: { opacity: 0.4 },
  achStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceElevated,
  },
  achStatusPillOn: { backgroundColor: COLORS.accentDim, borderWidth: 1, borderColor: COLORS.accentBorder },
  achStatusText: { color: COLORS.textMuted, fontSize: 9, fontWeight: '900' },
  achStatusTextOn: { color: COLORS.accent },

  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: 12,
    marginBottom: 8,
  },
  historyNumBox: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  historyNumText: { color: COLORS.accent, fontSize: 11, fontWeight: '900', fontVariant: ['tabular-nums'] },
  historyDate: { flex: 1, color: COLORS.text, fontSize: 13, fontWeight: '700' },
  historyTag: { color: COLORS.textMuted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },

  // Profile
  profileCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.xl,
    padding: 22,
    alignItems: 'center',
    marginTop: 8,
  },
  profileAvatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileAvatarLargeText: { color: COLORS.accentText, fontSize: 32, fontWeight: '900' },
  profileName: { color: COLORS.text, fontSize: 24, fontWeight: '900', marginBottom: 4 },
  profileStats: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  profileStatItem: { flex: 1, alignItems: 'center' },
  profileStatNum: { color: COLORS.text, fontSize: 22, fontWeight: '900', fontVariant: ['tabular-nums'] },
  profileStatDivider: { width: 1, height: 28, backgroundColor: COLORS.border },
  logoutBtn: {
    borderWidth: 1,
    borderColor: 'rgba(240, 101, 101, 0.35)',
    backgroundColor: 'rgba(240, 101, 101, 0.08)',
    paddingVertical: 14,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    marginTop: 16,
  },
  logoutBtnText: { color: COLORS.danger, fontSize: 12, fontWeight: '900', letterSpacing: 0.8 },

  // Empty state
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  emptyIcon: { color: COLORS.accent, fontSize: 28, marginBottom: 6 },
  emptyTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800' },

  // Navigation
  nav: {
    width: 68,
    flexDirection: 'column',
    backgroundColor: COLORS.surface,
    borderLeftWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 5,
    gap: 2,
  },
  navItem: {
    flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 3,
    borderRadius: RADIUS.sm, paddingVertical: 5, paddingHorizontal: 2,
  },
  navItemPhone: { flex: 1, minWidth: 0, paddingVertical: 4, gap: 2 },
  navItemSide: { width: '100%', flex: 1, paddingVertical: 8, gap: 5 },
  navItemActive: { backgroundColor: COLORS.accentDim },
  navIcon: { color: COLORS.textMuted, textAlign: 'center', includeFontPadding: false },
  navIconPhone: { fontSize: 21, lineHeight: 25 },
  navIconSide: { fontSize: 23, lineHeight: 28 },
  navIconActive: { color: COLORS.accent },
  navText: { color: COLORS.textMuted, fontWeight: '800', textAlign: 'center' },
  navTextPhone: { fontSize: 9, lineHeight: 12, letterSpacing: -0.2 },
  navTextSide: { fontSize: 10, lineHeight: 13 },
  navTextActive: { color: COLORS.accent },
});
