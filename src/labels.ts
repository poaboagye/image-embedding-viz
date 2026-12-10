// Plain-language meanings of the projection and attribute names in the data files.
// The buttons keep the names as they are. These texts appear when a button is hovered or focused,
// and the table under the tool lists the same meanings.

const LAYOUT_TIPS: {[name: string]: string} = {
	"LatentSpace": "My CNN design space. The 2-D bottleneck of my 3-D CNN, trained to predict each particle's performance from its shape.",
	"PCA 1-2": "PCA of the five simulated performance values, standardized. This view shows components 1 and 2.",
	"PCA 1-3": "PCA of the five simulated performance values, standardized. This view shows components 1 and 3.",
	"PCA 1-4": "PCA of the five simulated performance values, standardized. This view shows components 1 and 4.",
	"PCA 2-3": "PCA of the five simulated performance values, standardized. This view shows components 2 and 3.",
	"PCA 2-4": "PCA of the five simulated performance values, standardized. This view shows components 2 and 4.",
	"PCA 3-4": "PCA of the five simulated performance values, standardized. This view shows components 3 and 4.",
	"PCA": "Principal component analysis, a second PCA layout.",
	"t-SNE": "t-SNE, a nonlinear layout that keeps close neighbours together.",
	"ISOMAP": "Isomap, a nonlinear layout that keeps distances measured along the data.",
	"AutoEncoLatentSpace1-ELU": "The latent space of autoencoder 1, which uses ELU activations.",
	"AutoEncoLatentSpace1-ELU_tSNE": "t-SNE of the latent space of autoencoder 1 (ELU).",
	"AutoEncoLatentSpace2-SELU": "The latent space of autoencoder 2, which uses SELU activations.",
	"AutoEncoLatentSpace2-SELU_tSNE": "t-SNE of the latent space of autoencoder 2 (SELU)."
};

export function layoutTip(name: string): string
{
	return LAYOUT_TIPS[name] || "";
}

// The superformula: r(φ) = (|cos(mφ/4)/a|^n2 + |sin(mφ/4)/b|^n3)^(-1/n1).
const SHAPE_TIPS: {[key: string]: string} = {
	"m": "Supershape symmetry m, roughly the number of lobes.",
	"n1": "Supershape exponent n1.",
	"n2": "Supershape exponent n2, on the cosine term.",
	"n3": "Supershape exponent n3, on the sine term.",
	"a": "Supershape parameter a, which scales the cosine term.",
	"b": "Supershape parameter b, which scales the sine term."
};

const PERFORMANCE_TIPS: {[key: string]: string} = {
	"max_field": "The maximum field value in the simulation.",
	"avg_field": "The average field value in the simulation.",
	"scattering": "How strongly the particle scatters light, as a natural log.",
	"extinction": "The light removed by scattering and absorption together, as a natural log.",
	"absorption": "How much light the particle absorbs, as a natural log."
};

export function attributeTip(rawKey: string): string
{
	const key = rawKey.trim();
	if (key === "None") { return "Plain points, with no colour."; }
	if (key === "X-Axis") { return "The point's horizontal position in this projection."; }
	if (key === "Y-Axis") { return "The point's vertical position in this projection."; }
	if (key === "MSE") { return "The model's prediction error for this particle, as a mean squared error."; }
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
