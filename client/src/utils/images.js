export const cityImages = {
  'Mumbai':  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
  'Delhi':   'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&q=80',
  'Goa':     'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80',
  'Manali':  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  'Jaipur':  'https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=800&q=80',
  'Udaipur': 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80',
  'Kerala':  'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80',
  'Shimla':  'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80',
  'Agra':    'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&q=80',
  'Varanasi':'https://images.unsplash.com/photo-1561361058-c24e40827bdb?w=800&q=80',
  'default': 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80',
}

export const getImage = (city) => {
  const key = Object.keys(cityImages).find(k => city?.includes(k))
  return key ? cityImages[key] : cityImages['default']
}

export const cityImagesMultiple = {
  'Mumbai':  ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80','https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&q=80','https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&q=80','https://images.unsplash.com/photo-1595658658481-d53d3f999875?w=800&q=80','https://images.unsplash.com/photo-1455587734955-081b22074882?w=800&q=80'],
  'Delhi':   ['https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80','https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80'],
  'Goa':     ['https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80','https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80','https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80','https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80','https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80'],
  'Manali':  ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80'],
  'Jaipur':  ['https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=1200&q=80','https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&q=80','https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80'],
  'Udaipur': ['https://images.unsplash.com/photo-1548013146-72479768bada?w=1200&q=80','https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80'],
  'Kerala':  ['https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80','https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80','https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80'],
  'Shimla':  ['https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80','https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80'],
  'Agra':    ['https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1200&q=80','https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80'],
  'Varanasi':['https://images.unsplash.com/photo-1561361058-c24e40827bdb?w=1200&q=80','https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80'],
  'default': ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80','https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80'],
}

export const getImages = (city) => {
  const key = Object.keys(cityImagesMultiple).find(k => city?.includes(k))
  return key ? cityImagesMultiple[key] : cityImagesMultiple['default']
}
