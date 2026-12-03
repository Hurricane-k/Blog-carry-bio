# 一切换镜头，照片颜色就变了？是白平衡的锅吗？

Carry · 2026-11-21

原文：[微信公众号「迁移函数」](https://mp.weixin.qq.com/s/IOE0Pmjaxih0USlPKOWhzA)

参考文章：[Color correction for multi-camera systems: aligning white points](https://doi.org/10.1364/JOSAA.550307)

参考代码：[Hurricane-k/Demo-AlignWhitePoints](https://github.com/Hurricane-k/Demo-AlignWhitePoints)

当我们用手机或无人机从主摄切换到长焦时，同一场景的颜色可能会突然变化。白点不一致是原因之一，但相机的光谱响应（QE/camera spectral sensitivity curves）差异我们希望在切换镜头的时候，画面颜色更连贯。

![主摄拍摄的海滩](/images/white-point-alignment/main-camera.webp)
![3× 长焦拍摄的同一片海滩](/images/white-point-alignment/telephoto-camera.webp)

左边是主摄的完整画面。把滑块向右拖，左图会逐步放大，直到视野与右边的 3× 长焦图基本对齐。两张照片是先后拍摄的，海浪的位置可能略有不同。

## 为什么会色调不一致：找到容易被忽略的原因

不同镜头下得到的画面在做白平衡（AWB）的时候采用的是不同的白点。不同镜头拍到的画面范围不同，可能据此估计出不同白点。我们发现，如果通过转换对齐两颗相机的白点，很多场景下的颜色一致性都会明显改善。

## 我们怎么做：给两颗镜头/相机建立一套“白点对照关系”

我们以主摄画面估计的白点为标准（因为相较于三倍长焦，主摄的取景范围更大），假设某一光源在主摄中白点raw signal是 $[R_{\mathrm{M}}, G_{\mathrm{M}}, B_{\mathrm{M}}]$，如何得到该光源在三倍长焦下的白点raw signal是 $[R_{\mathrm{T}}, G_{\mathrm{T}}, B_{\mathrm{T}}]$ 呢？

我们求得一个 $3 \times 3$ 转换矩阵 $\mathbf{M}$，用它将主摄的白点映射到长焦的白点 $\mathbf{M}$：

$$
\begin{bmatrix}
R_{\mathrm{T}} & G_{\mathrm{T}} & B_{\mathrm{T}}
\end{bmatrix}
=
\begin{bmatrix}
R_{\mathrm{M}} & G_{\mathrm{M}} & B_{\mathrm{M}}
\end{bmatrix}
\mathbf{M}.
$$

**怎样让这个矩阵适用于更多实际场景？我们不可能在实验室或产线上测遍所有光源在不同相机下的RAW信号。**因此，我们从大量光源中挑选了19种有代表性的光源进行校准，再用最小二乘方法根据它们在两颗相机中的白点对应关系求得转换矩阵。至于具体如何选出这19种光源，涉及的细节比较学术，这里先不展开。

![19种代表性光源在可见光范围内的光谱功率分布](/images/white-point-alignment/representative-illuminants.png)

19种代表性光源在可见光范围内的光谱功率分布

你可能会问：这19种光源可以用于任意两颗相机的校准吗？这组光源并非针对某一对相机单独挑选，而是基于28台相机组成的756组相机配对和544种光源选出的。不过，具体效果仍取决于两颗相机的光谱响应有多接近。

## 怎样判断方法有没有效果？

我们用角误差（Angular Error）衡量转换后的长焦白点与参考白点（Ground Truth）之间的差异。角误差越小，说明转换后的白点越接近参考白点。这里先不展开图8的数据，我们直接看照片对比。

![主摄裁切后的海滩画面](/images/white-point-alignment/beach-main-cropped.webp)
![白点对齐前的 3× 长焦海滩画面](/images/white-point-alignment/telephoto-camera.webp)
![白点对齐后的 3× 长焦海滩画面](/images/white-point-alignment/beach-telephoto-aligned.webp)
![主摄裁切后俯拍的海浪](/images/white-point-alignment/waves-main-cropped.webp)
![白点对齐前的 3× 长焦海浪画面](/images/white-point-alignment/waves-telephoto.webp)
![白点对齐后的 3× 长焦海浪画面](/images/white-point-alignment/waves-telephoto-aligned.webp)

点击按钮，切换右侧两张 3× 长焦图的白点对齐前后版本。左侧裁切后的主摄图作为固定参照，可以对比海水和沙滩的颜色变化。

## 局限性是什么：

如果两颗相机的光谱灵敏度差异较大（Vora值较低），转换后的白点偏离参考白点（Ground Truth）的可能性就越大。

如果读者有兴趣可以到GitHub查看并试用演示代码，但是数据源是用公开数据集替换过了，所以得出的结果会和原文不太一样。
