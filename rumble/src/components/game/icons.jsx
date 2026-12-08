import React from "react";

const icon = (parts) => ({ className, ...rest }) => React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", width: 24, height: 24, className, ...rest }, ...parts);

const svgPath = (d) => React.createElement("path", { d });

const svgLine = (x1, y1, x2, y2) => React.createElement("line", { x1, y1, x2, y2 });

const svgPolyline = (points) => React.createElement("polyline", { points });

const svgPolygon = (points) => React.createElement("polygon", { points });

const speakerShape = svgPolygon("11 5 6 9 2 9 2 15 6 15 11 19 11 5");

export const Volume2 = icon([speakerShape, svgPath("M15.54 8.46a5 5 0 0 1 0 7.07"), svgPath("M19.07 4.93a10 10 0 0 1 0 14.14")]);

export const VolumeX = icon([speakerShape, svgLine(22, 9, 16, 15), svgLine(16, 9, 22, 15)]);

export const Maximize2 = icon([svgPolyline("15 3 21 3 21 9"), svgPolyline("9 21 3 21 3 15"), svgLine(21, 3, 14, 10), svgLine(3, 21, 10, 14)]);

export const Minimize2 = icon([svgPolyline("4 14 10 14 10 20"), svgPolyline("20 10 14 10 14 4"), svgLine(14, 10, 21, 3), svgLine(3, 21, 10, 14)]);

export const ArrowLeft = icon([svgPath("m12 19-7-7 7-7"), svgPath("M19 12H5")]);

export const Trash2 = icon([svgPath("M3 6h18"), svgPath("M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"), svgPath("M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"), svgLine(10, 11, 10, 17), svgLine(14, 11, 14, 17)]);

const Plus = icon([svgPath("M5 12h14"), svgPath("M12 5v14")]);

export const Bug = icon([svgPath("m8 2 1.88 1.88"), svgPath("M14.12 3.88 16 2"), svgPath("M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"), svgPath("M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"), svgPath("M12 20v-9"), svgPath("M6.53 9C4.6 8.8 3 7.1 3 5"), svgPath("M6 13H2"), svgPath("M3 21c0-2.1 1.7-3.9 3.8-4"), svgPath("M20.97 5c0 2.1-1.6 3.8-3.5 4"), svgPath("M22 13h-4"), svgPath("M17.2 17c2.1.1 3.8 1.9 3.8 4")]);
