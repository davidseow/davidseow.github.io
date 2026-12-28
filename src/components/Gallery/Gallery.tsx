import React from "react";
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";

import "./Gallery.css";

// Matched against the gallery's own width, which is the window width minus the
// 16px body margin (and minus the sidebar above 1024px).
const columnsCountBreakPoints = { 334: 1, 734: 2, 884: 3 };

const Gallery = (props) => {
  const { images } = props;

  return (
    <ResponsiveMasonry
      columnsCountBreakPoints={columnsCountBreakPoints}
      className="galleryContainer"
    >
      <Masonry className="gallery">
        {images.map((image: string, i: Number) => (
          <img key={i.toString()} src={image} alt="" />
        ))}
      </Masonry>
    </ResponsiveMasonry>
  );
};
export default Gallery;
