const width = 800;
const height = 450;

// create svg element
const svg = d3.select('.map-container')
  .append('svg')
  .attr('width', width)
  .attr('height', height);

svg.append('rect')
  .attr('width', width)
  .attr('height', height)
  .attr('fill', '#dceefb');

// simply maps longitude to the x-coordinate and latitude to the y-coordinate
const projection = d3.geoEquirectangular() 
  .scale(120)              
  .translate([width / 2, height / 2]);

// select drop down menu values
const yearSelect = document.querySelector('.year_selection');
const levSelect = document.querySelector('.lev_selection');

// load once on page load
loadYearAndDraw(yearSelect.value, levSelect.value);

// update when user changes year
yearSelect.addEventListener('change', () => {
  loadYearAndDraw(yearSelect.value, levSelect.value);
});
// update when user changes level
levSelect.addEventListener('change', () => {
  loadYearAndDraw(yearSelect.value, levSelect.value);
});

function loadYearAndDraw(yearValue, levValue) {
    const colName = `calc_${levValue}`;
    const filePath = `calc_years/${yearValue}.csv`; 

    d3.csv(filePath).then(data => {
    data.forEach(d => { //loop thru each column in given csv file 
      d.lat = Number(d.lat); // lat col
      d.lon = Number(d.lon); // lon col
      d.value = Number(d[colName]); // user given calc_lev
    });
    drawPoints(data); // call our function to actually create plot
    // data --> js array of objects 
  });
}

// actually draw using our lon and lat values
function drawPoints(data) {
    // remove previous dots
    svg.selectAll('circle').remove();

    if (!data || data.length === 0) return;

    // make a color scale
    const extent = d3.extent(data, d => d.value);
    const color = d3.scaleSequential(d3.interpolatePuBuGn)
        .domain([extent[1], extent[0]]);
    
    svg.selectAll('circle')
        .data(data)
        .enter()
        .append('circle')
        .attr('r', 2)     // small points
        .attr('cx', d => {
        const p = projection([d.lon, d.lat]); // maps our lat and lon column values to x and y axis coords
        return p ? p[0] : null;
        })
        .attr('cy', d => {
        const p = projection([d.lon, d.lat]);
        return p ? p[1] : null;
        })
        .attr('fill', d => Number.isFinite(d.value) ? color(d.value) : '#cccccc')
        .attr('opacity', 0.9);
}