// Plain-language meanings of the projection and attribute names in the data files.
// The buttons keep the names as they are. These texts appear when a button is hovered or focused.

const LAYOUT_TIPS: {[name: string]: string} = {
	"LatentSpace": "My CNN design space. Each point is a particle placed by the two-neuron bottleneck of my 3D CNN, which learned to predict performance from shape.",
	"PCA 1-2": "Principal component analysis (PCA) of the five simulated performance values, standardized. This view plots components 1 and 2.",
	"PCA 1-3": "Principal component analysis (PCA) of the five simulated performance values, standardized. This view plots components 1 and 3.",
	"PCA 1-4": "Principal component analysis (PCA) of the five simulated performance values, standardized. This view plots components 1 and 4.",
	"PCA 2-3": "Principal component analysis (PCA) of the five simulated performance values, standardized. This view plots components 2 and 3.",
	"PCA 2-4": "Principal component analysis (PCA) of the five simulated performance values, standardized. This view plots components 2 and 4.",
	"PCA 3-4": "Principal component analysis (PCA) of the five simulated performance values, standardized. This view plots components 3 and 4.",
	"PCA": "A second principal component analysis (PCA) layout.",
	"t-SNE": "t-distributed stochastic neighbour embedding (t-SNE). A nonlinear layout that keeps close neighbours close.",
	"ISOMAP": "Isomap. A nonlinear layout that preserves distances measured along the data, known as geodesic distances.",
	"AutoEncoLatentSpace1-ELU": "The latent space of autoencoder 1, a network that compresses its input into a small latent layer. It uses ELU (exponential linear unit) activations.",
	"AutoEncoLatentSpace1-ELU_tSNE": "t-SNE of the latent space of autoencoder 1 (ELU).",
	"AutoEncoLatentSpace2-SELU": "The latent space of autoencoder 2, a network that compresses its input into a small latent layer. It uses SELU (scaled exponential linear unit) activations.",
	"AutoEncoLatentSpace2-SELU_tSNE": "t-SNE of the latent space of autoencoder 2 (SELU)."
};

export function layoutTip(name: string): string
{
	return LAYOUT_TIPS[name] || "";
}

// The superformula: r(φ) = (|cos(mφ/4)/a|^n2 + |sin(mφ/4)/b|^n3)^(-1/n1).
const SHAPE_TIPS: {[key: string]: string} = {
	"m": "Superformula symmetry m. The shape's pattern repeats about m/2 times around it, so m = 7.6 gives about four arms.",
	"n1": "Superformula outer exponent n1. It controls how pinched or rounded the whole shape is.",
	"n2": "Superformula exponent n2 on the cosine term. It shapes the curvature of each lobe.",
	"n3": "Superformula exponent n3 on the sine term. It shapes the curvature of each lobe.",
	"a": "Superformula parameter a, which scales the cosine term.",
	"b": "Superformula parameter b, which scales the sine term."
};

const PERFORMANCE_TIPS: {[key: string]: string} = {
	"max_field": "Maximum field value in the simulation.",
	"avg_field": "Average field value in the simulation.",
	"scattering": "Scattering cross-section, the light the particle redirects. Shown as a natural log.",
	"extinction": "Extinction cross-section, the light removed in total by scattering and absorption. Shown as a natural log.",
	"absorption": "Absorption cross-section, the light the particle absorbs. Shown as a natural log."
};

export function attributeTip(rawKey: string): string
{
	const key = rawKey.trim();
	if (key === "None") { return "Plain points, with no colour."; }
	if (key === "X-Axis") { return "The point's horizontal position in this projection."; }
	if (key === "Y-Axis") { return "The point's vertical position in this projection."; }
	if (key === "MSE") { return "Mean squared error (MSE) of the model's predictions for this particle."; }
	if (key === "Distance To Selection") { return "How far each particle is from the one you selected."; }
	if (key === "eta") { return "Simulation setting η."; }
	if (key === "lambda") { return "Simulation setting λ."; }

	const match = key.match(/^(true_|pred_)?(.+)$/);
	if (!match) { return ""; }
	const prefix = match[1] || "";
	const base = match[2];
	if (SHAPE_TIPS[base])
	{
		return prefix === "pred_" ? `The autoencoder's prediction. ${SHAPE_TIPS[base]}` : SHAPE_TIPS[base];
	}
	if (PERFORMANCE_TIPS[base])
	{
		if (prefix === "true_") { return `Simulated value. ${PERFORMANCE_TIPS[base]}`; }
		if (prefix === "pred_") { return `The autoencoder's prediction. ${PERFORMANCE_TIPS[base]}`; }
		return `My CNN's prediction. ${PERFORMANCE_TIPS[base]}`;
	}
	return "";
}
