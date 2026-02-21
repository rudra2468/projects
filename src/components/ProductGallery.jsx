export default function ProductGallery({ images, mainImageIndex, setMainImageIndex }) {
  return (
    <div className="space-y-4">
      <img src={images[mainImageIndex]} alt="Main" className="w-full h-64 object-cover rounded-lg" />
      <div className="flex gap-2 overflow-x-auto">
        {images.map((img, index) => (
          <img 
            key={index}
            src={img}
            className={`w-20 h-20 object-cover rounded cursor-pointer ${
              index === mainImageIndex ? 'ring-2 ring-indigo-500' : ''
            }`}
            onClick={() => setMainImageIndex(index)}
          />
        ))}
      </div>
    </div>
  );
}
