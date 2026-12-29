UPDATE content_blocks
SET title='Technical Specifications & Gauge Standards',
    body='ALUMINIUM ALLOY GRADE: Structural roofing-grade aluminium alloy, confirmed against the approved project specification.' || char(10) ||
         'GAUGE OPTIONS: 0.45 mm, 0.50 mm, 0.55 mm, 0.60 mm, 0.65 mm, and 0.70 mm precision-rolled gauges.' || char(10) ||
         'COATING SYSTEMS: PVDF and polyester coating systems engineered for UV, weathering, and colour resistance.' || char(10) ||
         'WIND & CORROSION DURABILITY: Engineered profiles and protective finishes support wind loading and corrosion resistance when properly specified, fixed, and maintained.'
WHERE block_key='technical-specifications';
