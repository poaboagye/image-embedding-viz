import * as d3 from 'd3';
import { ScatterPlotWithImage } from './ScatterPlotWithImage';
import { ImageDetails } from './ImageDetails';
import { AttributeData } from './AttributeData';
import { DatasetSelector, DatasetAttributes, ProjectionAttributes} from './DatasetSelector';
import { pointWithImage, imageLookup } from './types';
import { installTooltips } from './tooltip';

installTooltips();
import { scaleBand, color } from 'd3';
import { onThemeChange } from './theme';

let scatterPlot: ScatterPlotWithImage = new ScatterPlotWithImage("scatterPlot", "selectedPointContainer", onBrushSelectionChange);
let imageDetails: ImageDetails = new ImageDetails("outerImageDetailsContainer", "innerImageDetailsContainer","selectedPointContainer", "sortByContainer", onPointSelectionChange);
let attributeData: AttributeData = new AttributeData();
let dataSelector: DatasetSelector;
document.getElementById('exportSubsetButton').onclick = () => onExportSubsetClick();
let currentDatasetDisplayName: string;
let currentProjectionDisplayName: string;


// The example data ships with the app in data/, so the same build works locally and on GitHub Pages.
let baseFolder = "../data/image-embedding-data/";

d3.json(baseFolder + 'examples.json').then(data =>
{
	dataSelector = new DatasetSelector("examplesContainer", "projectionSelectContainer", data, onDatasetChange);
	
	// Choose first dataset by default
	onDatasetChange(data[0]);
	dataSelector.updateProjectionList(data[0]);
});


function onDatasetChange(dataAttr: DatasetAttributes, projAttr?: ProjectionAttributes): void
{
	currentDatasetDisplayName = dataAttr.displayName;
	let extraPath = dataAttr.folderName;
	if (extraPath[extraPath.length - 1] !== "/")
	{
		extraPath += "/";
	}
	let dataFolder = baseFolder + extraPath;
	let projectionSwitchOnly = true;
	if (!projAttr)
	{
		projAttr = dataAttr.projectionList[0];
		projectionSwitchOnly = false;
	}
	currentProjectionDisplayName = projAttr.displayName;
	d3.json(dataFolder + projAttr.filename).then((data: pointWithImage[]) =>
	{
		attributeData.onDataChange(data, dataAttr.imageWidth, dataAttr.imageHeight);

		maybeLoadDistanceMatrix(dataAttr, dataFolder).then(() =>
		{
			scatterPlot.onDataChange(data, attributeData, projectionSwitchOnly, true);

			d3.json(dataFolder + 'imageLookup.json').then((imageLookup: imageLookup)  =>
			{
				imageDetails.onDataChange(
					attributeData,
					imageLookup,
					dataFolder + "tiledImg.png",
					projectionSwitchOnly
					);
			});
		})
	});

}

async function maybeLoadDistanceMatrix(dataAttr: DatasetAttributes, dataFolder: string): Promise<void>
{
	const parts = dataAttr.distanceMatrixFileParts;
	if (parts && parts.length > 0)
	{
		// A large matrix is stored in parts so each file stays under GitHub's file size limit.
		Promise.all(parts.map(part => d3.buffer(dataFolder + part))).then((buffers: ArrayBuffer[]) =>
		{
			const totalBytes = buffers.reduce((sum, buffer) => sum + buffer.byteLength, 0);
			const joined = new Uint8Array(totalBytes);
			let offset = 0;
			for (const buffer of buffers)
			{
				joined.set(new Uint8Array(buffer), offset);
				offset += buffer.byteLength;
			}
			attributeData.addDistanceMatrixFromArray(new Float32Array(joined.buffer));
		});
	}
	else if (dataAttr.distanceMatrixFilename)
	{
		d3.buffer(dataFolder + dataAttr.distanceMatrixFilename).then((data: ArrayBuffer) =>
		{
			let rawArray = new Float32Array(data);
			attributeData.addDistanceMatrixFromArray(rawArray);
		});
	}
	else
	{
		attributeData.hasDistanceMatrix = false;
	}
}


function onBrushSelectionChange(data: pointWithImage[]): void
{
	scatterPlot.onBrushSelectionChange();
	imageDetails.onBrushSelectionChange(data);
}

function onPointSelectionChange(data: pointWithImage | null): void
{
	scatterPlot.onSelectedPointChange(data);
}

function onExportSubsetClick(): void
{
	let fullExportString = '';
	if (imageDetails.currentSelection.length === 0)
	{
		alert('No points are selected for export.')
		return;
	}

	const sortKey = imageDetails.currentSortKey;
	let sortString = 'sort-ascending: ' + sortKey;
	fullExportString += sortString + '\n';

	let [minV, maxV] = scatterPlot.getColorScaleFilterBounds();
	let colorScaleKey = scatterPlot.currentAttributeKey;
	if (colorScaleKey !== 'None')
	{
		if (maxV !== Infinity)
		{
			let filterAttributeString = `filter-${colorScaleKey}: [${minV}, ${maxV}]`;
			fullExportString += filterAttributeString + '\n';

		}
	}

	let [[left, top], [right, bottom]] = [[Infinity, Infinity], [Infinity, Infinity]];
	if (typeof scatterPlot.lastSelectionInValueSpace !== "undefined" && scatterPlot.lastSelectionInValueSpace !== null)
	{
		[[left, top], [right, bottom]] = scatterPlot.lastSelectionInValueSpace;
	}
	if (left !== Infinity)
	{
		let filterXString = `filter-x: [${left}, ${right}]`;
		let filterYString = `filter-y: [${bottom}, ${top}]`;
		fullExportString += filterXString + '\n';
		fullExportString += filterYString + '\n';
	}

	let firstPoint = imageDetails.currentSelection[0];
	let columnHeaders = ['imageKey', 'x', 'y']
	if (firstPoint.attributes)
	{
		for (let attr in firstPoint.attributes)
		{
			columnHeaders.push(attr);
		}
	}

	let headerString = columnHeaders.join(',')
	let attrHeaders = columnHeaders.slice(3)
	fullExportString += '\n' + headerString + '\n';

	for (let point of imageDetails.currentSelection)
	{
		let thisRow = point.image + ',' + point.x + ',' + point.y;
		for (let columnKey of attrHeaders)
		{
			thisRow += ',' + point.attributes[columnKey].value;
		}
		fullExportString += thisRow + '\n';
	}
	let filename = currentDatasetDisplayName + '^' + currentProjectionDisplayName

	downloadFileFromText(filename + '.txt', fullExportString);
}

function downloadFileFromText(filename: string, text: string): void
{
	let tempEl = document.createElement('a');
	tempEl.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
	tempEl.setAttribute('download', filename);
	tempEl.classList.add('noDisp');
	document.body.appendChild(tempEl);
	tempEl.click();
	console.log(tempEl);
	document.body.removeChild(tempEl);
}

// Redraw at the new size once the window has stopped changing size, rather than on every resize event.
let resizeTimer: number;
window.onresize = () => {
	window.clearTimeout(resizeTimer);
	resizeTimer = window.setTimeout(() => {
		imageDetails.onWindowResize();
		scatterPlot.onWindowResize();
	}, 150);
}

// Point colours come from the theme's CSS variables, so repaint them when the light/dark toggle is used.
onThemeChange(() => scatterPlot.onThemeChange());

window.onkeydown = (ev: KeyboardEvent) =>
{
	if (ev.shiftKey)
	{
		scatterPlot.onShiftKeyDown();
	}
}

window.onkeyup = (ev: KeyboardEvent) =>
{
	if (!ev.shiftKey)
	{
		scatterPlot.onShiftKeyUp();
	}
}
