对白平衡熟悉的我们大多时候都会想当然的用Angular Error去评价白点估计的准确与否，Angular Error越小，说明估计的白点就越靠近ground-truth，目前state-of-the-art方法在各种数据集能把平均Angular Error缩小到2$\degree$左右。  

在这里，我就不赘述如何估计白点的方法，主要可以分为statistic-based methods以及learning-based methods（这当然并不全面）。

我这里想说的是，Angular Error只能保证estimated white point和ground-truth white point之间的角度大小，并不能控制偏移量的方向，是沿着planckian locus抑或是垂直于planckian locus，是往高色温偏移，还是往低色温偏移，是往postive $D_{uv}$偏移或是negative $D_{uv}$偏移，毕竟Angular Error并不能代表人眼对色差的感知，所以我们就琢磨了一下不同方向的等量的Angular Error带来的色差是否相同。

于是我就做了以下一个可以交互的gadget。我们采用simplified ISP pipeline，除了去马赛克之外，我们仅对图像做white balance，color space transformation and 2.2 gamma。其中唯一的变量仅为白点的选择，matrix for color space transformation采用固定矩阵，因为这个Nikon D40的`NEF` example的EXIF，RAW和Nikon MakerNote中并没有找到`ColorMatrix1/2`,`ForwardMatrix1/2`或是`CalibrationIlluminant1/2`。欢迎去读原文[*Beyond Angular Error: Rethinking Metric for White Balance and Its Effect on Image Color Appearance*](https://onlinelibrary.wiley.com/doi/10.1002/col.70084)。

