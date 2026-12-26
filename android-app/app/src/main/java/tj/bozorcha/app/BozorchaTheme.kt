package tj.bozorcha.app

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Ink = Color(0xFF171717)
val Charcoal = Color(0xFF222222)
val Gold = Color(0xFFC8A96B)
val GoldLight = Color(0xFFE9D8B5)
val Canvas = Color(0xFFF3F1EC)
val CardWhite = Color(0xFFFFFEFC)
val Muted = Color(0xFF77736C)
val Border = Color(0xFFE5E0D6)

private val BozorchaColors = lightColorScheme(
    primary = Ink,
    onPrimary = Color.White,
    secondary = Gold,
    onSecondary = Ink,
    background = Canvas,
    onBackground = Ink,
    surface = CardWhite,
    onSurface = Ink,
    surfaceVariant = Color(0xFFEAE6DE),
    onSurfaceVariant = Muted
)

@Composable
fun BozorchaTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = BozorchaColors, content = content)
}
