export interface CollectionPoint {
  name: string;
  owner: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  location: {
    type: "Point";
    coordinates: [number, number];
  };
}

export interface CollectionPointResponse {
  collectionPoints: CollectionPoint[];
}