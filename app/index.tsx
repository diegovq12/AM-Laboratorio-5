import Ionicons from "@expo/vector-icons/Ionicons";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import * as MediaLibrary from 'expo-media-library';
import React, { useRef, useState } from "react";
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Badge } from "../src/components/Badge";
import { BubbleLevel } from "../src/components/BubbleLevel";
import { Compass } from "../src/components/Compass";
import { useGeofence } from "../src/hooks/useGeofence";
import { useHeading } from "../src/hooks/useHeading";
import { useLevel } from "../src/hooks/useLevel";

export default function Index() {
  // Hooks para sensores y geolocalización
  const geofence = useGeofence();
  const heading = useHeading();
  const level = useLevel();

  // Permisos de cámara
  const [permission, requestPermission] = useCameraPermissions();
  const [type, setType] = useState<CameraType>("back");
  
  // Estado para la URI de la foto tomada
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoMetadata, setPhotoMetadata] = useState<any>(null);
  
  // Estado para permisos de media library
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  
  // Referencia al componente CameraView
  const cameraRef = useRef<CameraView>(null);

  // Verificar si todas las condiciones se cumplen para habilitar la cámara
  // Cambiado de level.isStable a level.isLevel para que sea más fácil
  const canTakePhoto = geofence.inRange && heading.isNorth && level.isLevel;
  
  // Debug directo - mostrar valores exactos
  // console.log('=== DEBUG CONDICIONES ===');
  // console.log('Geocerca inRange:', geofence.inRange, '| Distancia:', geofence.distance);
  // console.log('Heading isNorth:', heading.isNorth, '| Grados:', heading.heading);
  // console.log('Level isLevel:', level.isLevel, '| Tilt:', level.tilt);
  // console.log('CAN TAKE PHOTO:', canTakePhoto);
  // console.log('========================');

  // Manejar permisos de cámara
  if (!permission) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Verificando permisos de cámara...</Text>
      </View>
    );
  }

  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permissionText}>
          Necesitamos permiso para usar la cámara.
        </Text>
        <TouchableOpacity style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnTxt}>Conceder permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Función para tomar foto con validaciones
  const handleTakePhoto = async () => {
    if (!canTakePhoto) {
      Alert.alert(
        "Condiciones no cumplidas",
        "Debes cumplir las 3 condiciones para tomar una foto:\n• Estar dentro del radio de 50m\n• Apuntar al Norte (±15°)\n• Mantener el teléfono nivelado por 2 segundos"
      );
      return;
    }

    try {
      const pic = await cameraRef.current?.takePictureAsync();
      if (pic?.uri) {
        // Crear metadata de la foto
        const metadata = {
          timestamp: new Date().toLocaleString(),
          latitude: geofence.currentLocation?.coords.latitude.toFixed(5),
          longitude: geofence.currentLocation?.coords.longitude.toFixed(5),
          heading: heading.heading?.toFixed(0) + '°',
          levelStatus: 'Nivelado: OK',
          distance: geofence.distance?.toFixed(1) + 'm'
        };
        
        setPhotoUri(pic.uri);
        setPhotoMetadata(metadata);
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo tomar la foto");
    }
  };

  // Función para guardar la foto en la galería
  const saveToGallery = async () => {
    if (!photoUri) return;

    try {
      // Solicitar permisos si no los tenemos
      if (!mediaPermission?.granted) {
        const permission = await requestMediaPermission();
        if (!permission.granted) {
          Alert.alert(
            "Permiso requerido",
            "Necesitamos permiso para guardar fotos en tu galería"
          );
          return;
        }
      }

      // Guardar la foto en la galería
      const asset = await MediaLibrary.saveToLibraryAsync(photoUri);
      Alert.alert(
        "¡Éxito!",
        "La foto se ha guardado en tu galería",
        [{ text: "OK" }]
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "No se pudo guardar la foto en la galería"
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* Vista de la cámara */}
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={type}
        enableTorch={false}
      />

      {/* Overlay con información de sensores */}
      <View style={styles.overlay}>
        <ScrollView 
          style={styles.sensorPanel}
          showsVerticalScrollIndicator={false}
        >
          {/* Estado de permisos y servicios */}
          <View style={styles.badgeContainer}>
            <Badge 
              label="GPS" 
              status={geofence.hasPermission ? 'success' : 'error'}
              value={geofence.hasPermission ? 'Activo' : 'Sin permiso'}
            />
            <Badge 
              label="Brújula" 
              status={heading.isAvailable ? 'success' : 'error'}
              value={heading.isAvailable ? 'Disponible' : 'No disponible'}
            />
            <Badge 
              label="Nivel" 
              status={level.isAvailable ? 'success' : 'error'}
              value={level.isAvailable ? 'Disponible' : 'No disponible'}
            />
          </View>


          {/* Información de geocerca */}
          <View style={styles.section}>
            <Badge 
              label="Distancia al objetivo" 
              status={geofence.inRange ? 'success' : 'warning'}
              value={geofence.distance ? `${geofence.distance.toFixed(1)}m` : '--m'}
            />
            {geofence.targetLocation && (
              <Text style={styles.targetInfo}>
                Objetivo: {geofence.targetLocation.lat.toFixed(5)}, {geofence.targetLocation.lon.toFixed(5)}
              </Text>
            )}
          </View>

          {/* Componente Brújula */}
          <Compass heading={heading.heading} isNorth={heading.isNorth} />

          {/* Componente Nivel */}
          <BubbleLevel 
            tilt={level.tilt}
            isLevel={level.isLevel}
            isStable={level.isStable}
            stableProgress={level.stableProgress}
          />

          {/* Debug visual temporal */}
          <View style={styles.debugContainer}>
            <Text style={styles.debugTitle}>DEBUG - Estado Actual:</Text>
            <Text style={styles.debugText}>
              Geocerca: {geofence.inRange ? '✅ OK' : '❌ FALLA'} ({geofence.distance?.toFixed(1)}m)
            </Text>
            <Text style={styles.debugText}>
              Norte: {heading.isNorth ? '✅ OK' : '❌ FALLA'} ({heading.heading?.toFixed(0)}°)
            </Text>
            <Text style={styles.debugText}>
              Nivel: {level.isLevel ? '✅ OK' : '❌ FALLA'} ({level.tilt?.toFixed(1)}°)
            </Text>
            <Text style={[styles.debugText, { fontWeight: 'bold', fontSize: 16 }]}>
              BOTÓN: {canTakePhoto ? '✅ HABILITADO' : '❌ BLOQUEADO'}
            </Text>
          </View>

          {/* Errores */}
          {(geofence.error || heading.error || level.error) && (
            <View style={styles.errorContainer}>
              {geofence.error && <Text style={styles.errorText}>GPS: {geofence.error}</Text>}
              {heading.error && <Text style={styles.errorText}>Brújula: {heading.error}</Text>}
              {level.error && <Text style={styles.errorText}>Nivel: {level.error}</Text>}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Controles de cámara */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => setType(type === "back" ? "front" : "back")}
        >
          <Ionicons name="camera-reverse-outline" size={32} color="#000" />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.cameraBtn,
            { 
              backgroundColor: canTakePhoto ? "#4CAF50" : "#666",
              opacity: canTakePhoto ? 1 : 0.5
            }
          ]}
          onPress={handleTakePhoto}
          disabled={!canTakePhoto}
        >
          <Ionicons 
            name="camera-outline" 
            size={40} 
            color={canTakePhoto ? "#fff" : "#ccc"} 
          />
        </TouchableOpacity>
      </View>

      {/* Preview de la foto con marca de agua */}
      {photoUri && photoMetadata && (
        <View style={styles.preview}>
          <TouchableOpacity 
            style={styles.closeBtn}
            onPress={() => {
              setPhotoUri(null);
              setPhotoMetadata(null);
            }}
          >
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          
          <Image
            source={{ uri: photoUri }}
            style={styles.previewImage}
          />
          
          {/* Marca de agua */}
          <View style={styles.watermark}>
            <Text style={styles.watermarkText}>{photoMetadata.timestamp}</Text>
            <Text style={styles.watermarkText}>
              {photoMetadata.latitude}, {photoMetadata.longitude}
            </Text>
            <Text style={styles.watermarkText}>Heading: {photoMetadata.heading}</Text>
            <Text style={styles.watermarkText}>{photoMetadata.levelStatus}</Text>
            <Text style={styles.watermarkText}>Distancia: {photoMetadata.distance}</Text>
          </View>

          {/* Botón para guardar en galería */}
          <TouchableOpacity 
            style={styles.saveBtn}
            onPress={saveToGallery}
          >
            <Ionicons name="download-outline" size={24} color="#fff" />
            <Text style={styles.saveBtnText}>Guardar en Galería</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
  },
  sensorPanel: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    maxHeight: '60%',
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 16,
  },
  section: {
    alignItems: 'center',
    marginBottom: 8,
  },
  targetInfo: {
    color: 'white',
    fontSize: 12,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  errorContainer: {
    backgroundColor: 'rgba(244, 67, 54, 0.9)',
    padding: 12,
    borderRadius: 8,
    margin: 8,
  },
  errorText: {
    color: 'white',
    fontSize: 12,
    marginBottom: 4,
  },
  controls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  controlBtn: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 50,
  },
  cameraBtn: {
    padding: 20,
    borderRadius: 50,
  },
  preview: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 8,
    borderRadius: 20,
    zIndex: 1,
  },
  previewImage: {
    width: '90%',
    height: '70%',
    borderRadius: 8,
  },
  watermark: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 12,
    borderRadius: 8,
  },
  watermarkText: {
    color: 'white',
    fontSize: 12,
    marginBottom: 2,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  permissionText: {
    textAlign: "center",
    marginBottom: 16,
    fontSize: 16,
  },
  btn: {
    backgroundColor: "#111",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
    color: "black"
  },
  btnTxt: {
    color: "white",
    fontWeight: "600"
  },
  debugContainer: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 12,
    borderRadius: 8,
    margin: 8,
  },
  debugTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  debugText: {
    color: 'white',
    fontSize: 12,
    marginBottom: 4,
  },
  saveBtn: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  saveBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
